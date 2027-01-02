import 'package:flutter/material.dart';
import 'package:flutter_riverpod/flutter_riverpod.dart';
import 'package:bolivia_experience/config/colors.dart';
import 'package:bolivia_experience/features/efemerides/data/efemerides_service.dart';
import 'package:bolivia_experience/features/efemerides/presentation/providers/efemerides_provider.dart';

const _months = [
  'enero',
  'febrero',
  'marzo',
  'abril',
  'mayo',
  'junio',
  'julio',
  'agosto',
  'septiembre',
  'octubre',
  'noviembre',
  'diciembre',
];

/// "El día de hoy" en el inicio. No ocupa lugar mientras carga, si falla o si
/// hoy no hay efemérides.
class EfemeridesCard extends ConsumerWidget {
  const EfemeridesCard({super.key});

  @override
  Widget build(BuildContext context, WidgetRef ref) {
    final today = ref.watch(efemeridesTodayProvider).valueOrNull;
    if (today == null || today.items.isEmpty) return const SizedBox.shrink();

    return Container(
      width: double.infinity,
      margin: const EdgeInsets.only(bottom: 20),
      padding: const EdgeInsets.all(16),
      decoration: BoxDecoration(
        color: AppColors.secondary50,
        borderRadius: BorderRadius.circular(16),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              const Icon(
                Icons.history_edu_outlined,
                color: AppColors.secondary800,
                size: 22,
              ),
              const SizedBox(width: 8),
              Expanded(
                child: Text(
                  'El día de hoy · ${today.date.day} de ${_months[today.date.month - 1]}',
                  style: const TextStyle(
                    fontSize: 13,
                    fontWeight: FontWeight.w600,
                    color: AppColors.secondary900,
                  ),
                ),
              ),
            ],
          ),
          for (final item in today.items) ...[
            const SizedBox(height: 12),
            _EfemerideItem(item: item, currentYear: today.date.year),
          ],
        ],
      ),
    );
  }
}

class _EfemerideItem extends StatelessWidget {
  final Efemeride item;
  final int currentYear;

  const _EfemerideItem({required this.item, required this.currentYear});

  @override
  Widget build(BuildContext context) {
    final year = item.year;
    final yearsAgo = year == null ? 0 : currentYear - year;

    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        Text(
          item.title,
          style: const TextStyle(
            fontSize: 16,
            fontWeight: FontWeight.w700,
            color: AppColors.neutral900,
          ),
        ),
        if (yearsAgo > 0)
          Text(
            '$year · hace $yearsAgo ${yearsAgo == 1 ? 'año' : 'años'}',
            style: const TextStyle(fontSize: 12, color: AppColors.neutral600),
          ),
        const SizedBox(height: 4),
        Text(
          item.description,
          style: const TextStyle(
            fontSize: 13,
            height: 1.4,
            color: AppColors.neutral700,
          ),
        ),
      ],
    );
  }
}
