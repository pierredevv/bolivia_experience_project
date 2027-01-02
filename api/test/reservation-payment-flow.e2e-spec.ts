import { Test } from '@nestjs/testing';
import { INestApplication, ValidationPipe } from '@nestjs/common';
import * as request from 'supertest';
import { AppModule } from '../src/app.module';
import { TransformInterceptor } from '../src/common/interceptors/transform.interceptor';
import { AllExceptionsFilter } from '../src/common/filters/all-exceptions.filter';
import { PrismaService } from '../src/prisma/prisma.service';
import { PlatformConfigService } from '../src/modules/platform-config/platform-config.service';
import { StripeProvider } from '../src/modules/payments/providers/stripe.provider';

/**
 * Ciclo de reserva y pago contra la base de datos real; solo Stripe es falso.
 * Los tests unitarios mockean Prisma y no detectan, por ejemplo, que falte una
 * columna obligatoria al crear el pago.
 */
describe('Reserva y pago (e2e)', () => {
  let app: INestApplication;
  let prisma: PrismaService;
  let rate: number;
  const run = `${Date.now()}`;
  const date = new Date(Date.now() + 30 * 864e5).toISOString().slice(0, 10);

  const stripe = {
    name: 'stripe',
    isEnabled: jest.fn().mockResolvedValue(true),
    createPaymentIntent: jest.fn(),
    retrievePaymentIntent: jest.fn().mockResolvedValue({ status: 'succeeded' }),
    refund: jest.fn().mockResolvedValue(undefined),
    verifyWebhookSignature: jest.fn().mockResolvedValue(true),
  };

  type Session = { id: string; token: string; refresh: string };
  let client: Session;
  let other: Session;
  let partner: Session;
  const products: Record<string, string> = {};

  const api = () => request(app.getHttpServer());
  const post = (path: string, user: Session, body: object = {}) =>
    api().post(`/api/v1${path}`).set('Authorization', `Bearer ${user.token}`).send(body);

  async function signUp(tag: string, role?: string): Promise<Session> {
    const email = `flow-${tag}-${run}@example.com`;
    await api()
      .post('/api/v1/auth/register')
      .send({ email, name: tag, password: 'password123' })
      .expect(201);
    if (role) await prisma.user.update({ where: { email }, data: { role } });
    // Evita repetir el mismo refresh token (jti por milisegundo).
    await new Promise((r) => setTimeout(r, 1100));
    const res = await api()
      .post('/api/v1/auth/login')
      .send({ email, password: 'password123' })
      .expect(200);
    const { user, accessToken, refreshToken } = res.body.data;
    return { id: user.id, token: accessToken, refresh: refreshToken };
  }

  const reserve = async (product: string, partySize = 2, time = '10:00') => {
    const res = await post('/reservations', client, {
      productId: products[product],
      date,
      time,
      partySize,
    }).expect(201);
    return res.body.data;
  };
  const usd = (bob: number) => Math.round((bob / rate) * 100) / 100;

  beforeAll(async () => {
    const module = await Test.createTestingModule({ imports: [AppModule] })
      .overrideProvider(StripeProvider)
      .useValue(stripe)
      .compile();
    app = module.createNestApplication();
    app.setGlobalPrefix('api/v1');
    app.useGlobalInterceptors(new TransformInterceptor());
    app.useGlobalFilters(new AllExceptionsFilter());
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        transformOptions: { enableImplicitConversion: true },
      }),
    );
    await app.init();
    prisma = app.get(PrismaService);
    rate = await app.get(PlatformConfigService).getFloat('exchange_rate_usd_bob', 1);

    let n = 0;
    stripe.createPaymentIntent.mockImplementation(async () => {
      const id = `pi_${run}_${++n}`;
      return { providerTransactionId: id, clientSecret: `${id}_secret`, currency: 'USD' };
    });

    client = await signUp('cliente');
    other = await signUp('otro');
    partner = await signUp('socio', 'empresa');

    const policy = await prisma.cancellationPolicy.create({
      data: {
        name: `Mitad ${run}`,
        rulesJson: JSON.stringify([{ hastaHoras: 24, reembolso: 50 }, { reembolso: 0 }]),
      },
    });
    const make = async (key: string, data: object) => {
      const p = await prisma.product.create({
        data: { name: `${key} ${run}`, socioId: partner.id, policyId: policy.id, ...data },
      });
      products[key] = p.id;
    };
    await make('experiencia', {
      type: 'experiencia',
      modalidadReserva: 'instantanea',
      price: 0,
      pricePerAdult: 35,
    });
    await make('conTramos', {
      type: 'experiencia',
      modalidadReserva: 'instantanea',
      price: 0,
      pricePerAdult: 100,
      tramosPrecioJson: JSON.stringify([
        { min: 1, max: 3, precio: 90 },
        { min: 4, max: 10, precio: 60 },
      ]),
    });
    await make('solicitud', { modalidadReserva: 'solicitud', price: 80 });
  }, 90000);

  beforeEach(() => stripe.refund.mockReset().mockResolvedValue(undefined));

  afterAll(async () => {
    await app.close();
  });

  it('cobra la experiencia por su precio por adulto, no 0', async () => {
    const r = await reserve('experiencia', 2);
    expect(r.payment.subtotal).toBe(70);
    expect(r.payment.amount).toBe(usd(70));
    expect(r.payment.currency).toBe('USD');
    expect(r.payment.paymentIntentClientSecret).toBeTruthy();
  });

  it('aplica el tramo de precio que corresponde al tamaño del grupo', async () => {
    expect((await reserve('conTramos', 2, '11:00')).payment.subtotal).toBe(180);
    expect((await reserve('conTramos', 5, '12:00')).payment.subtotal).toBe(300);
  });

  it('solicitud: no se paga antes de confirmar, y después sí', async () => {
    const r = await reserve('solicitud', 2);
    const pay = { amount: 1, type: 'reservation', referenceId: r.id, description: 'x' };
    await post('/payments', client, pay).expect(400);

    const confirmed = await post(`/reservations/${r.id}/confirm`, partner).expect(201);
    const { payment } = confirmed.body.data;
    expect(confirmed.body.data.status).toBe('confirmed');
    expect(payment.subtotal).toBe(160);
    expect(payment.amount).toBe(usd(160));
    expect(payment.paymentIntentClientSecret).toBeTruthy();

    const again = await post('/payments', client, pay).expect(201);
    expect(again.body.data.paymentId).toBe(payment.id);

    const paid = await post(`/payments/${payment.id}/confirm`, client).expect(201);
    expect(paid.body.data.status).toBe('held');

    // Cambiar de método no puede pisar un pago ya cobrado.
    await prisma.payment.update({ where: { id: payment.id }, data: { provider: 'paypal' } });
    const after = await post('/payments', client, pay).expect(201);
    expect(after.body.data.status).toBe('held');
  });

  const paidReservation = async (time: string) => {
    const r = await reserve('experiencia', 2, time);
    await post(`/payments/${r.payment.id}/confirm`, client).expect(201);
    return r;
  };
  const cancel = (id: string) =>
    api()
      .patch(`/api/v1/reservations/${id}/cancel`)
      .set('Authorization', `Bearer ${client.token}`)
      .send({});

  it('cancelar devuelve el dinero en el proveedor, en la moneda cobrada', async () => {
    const r = await paidReservation('14:00');
    const stored = await prisma.payment.findUniqueOrThrow({ where: { id: r.payment.id } });
    await cancel(r.id).expect(200);

    const half = Math.round(usd(70) * 0.5 * 100) / 100;
    expect(stripe.refund).toHaveBeenCalledWith(
      stored.providerTransactionId,
      Math.round(half * 100),
      `refund:${r.payment.id}`,
    );
    const payment = await prisma.payment.findUniqueOrThrow({ where: { id: r.payment.id } });
    expect(payment.status).toBe('refunded');
    expect(Number(payment.refundAmount)).toBe(half);
  });

  it('si el proveedor rechaza el reembolso, nada queda marcado como devuelto', async () => {
    const r = await paidReservation('15:00');
    stripe.refund.mockRejectedValue(new Error('stripe caido'));
    await cancel(r.id).expect(502);

    const row = await prisma.reservation.findUniqueOrThrow({
      where: { id: r.id },
      include: { payments: true },
    });
    expect(row.status).toBe('confirmed');
    expect(row.payments[0].status).toBe('held');
  });

  it('el refresh token solo renueva la sesión de su dueño', async () => {
    await api()
      .post('/api/v1/auth/refresh')
      .send({ userId: client.id, refreshToken: other.refresh })
      .expect(401);
    const ok = await api()
      .post('/api/v1/auth/refresh')
      .send({ userId: client.id, refreshToken: client.refresh })
      .expect(200);
    expect(ok.body.data.accessToken).toBeTruthy();
  });
});
