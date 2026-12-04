import 'dart:async';

import 'package:material_ui/material_ui.dart';

import '../prayer.dart';
import '../session.dart';
import '../theme.dart';
import '../widgets.dart';

const _icons = {
  'fajr': Icons.nights_stay_outlined,
  'sunrise': Icons.wb_twilight_rounded,
  'dhuhr': Icons.wb_sunny_outlined,
  'asr': Icons.wb_cloudy_outlined,
  'maghrib': Icons.wb_twilight_outlined,
  'isha': Icons.bedtime_outlined,
};

const _weekdays = ['Дшб', 'Сшб', 'Чшб', 'Пшб', 'Ҷумъа', 'Шнб', 'Якш'];

class PrayerScreen extends StatefulWidget {
  const PrayerScreen({super.key});

  @override
  State<PrayerScreen> createState() => _PrayerScreenState();
}

class _PrayerScreenState extends State<PrayerScreen> {
  String? _city;
  Timer? _timer;

  @override
  void initState() {
    super.initState();
    savedPrayerCity(Session.instance.user?['city'] as String?).then((city) {
      if (mounted) setState(() => _city = city);
    });
    _timer = Timer.periodic(const Duration(seconds: 30), (_) {
      if (mounted) setState(() {});
    });
  }

  @override
  void dispose() {
    _timer?.cancel();
    super.dispose();
  }

  Future<void> _chooseCity() async {
    final city = await showModalBottomSheet<String>(
      context: context,
      isScrollControlled: true,
      builder: (_) => _CityPicker(current: _city!),
    );
    if (city == null || !mounted) return;
    setState(() => _city = city);
    savePrayerCity(city);
  }

  @override
  Widget build(BuildContext context) {
    if (_city == null) return const Scaffold(body: Spinner());
    final city = prayerCities[_city]!;
    final now = DateTime.now();
    final today = prayerTimes(localDay(city), city);
    final next = nextPrayer(city, now);
    final polar = prayers.any((k) => today[k] == null);

    return Scaffold(
      appBar: const BackBar(),
      body: ListView(
        physics: const BouncingScrollPhysics(),
        padding: const EdgeInsets.fromLTRB(20, 8, 20, 32),
        children: [
          const Text('Вақти намоз',
              style: TextStyle(fontSize: 30, fontWeight: FontWeight.w700, letterSpacing: -0.6, height: 1.1)),
          const SizedBox(height: 16),
          GestureDetector(
            onTap: _chooseCity,
            child: Row(
              children: [
                const Icon(Icons.place_outlined, size: 18, color: AppColors.muted),
                const SizedBox(width: 6),
                Text(_city!, style: const TextStyle(fontSize: 15, fontWeight: FontWeight.w500)),
                const Icon(Icons.expand_more_rounded, size: 20, color: AppColors.muted),
              ],
            ),
          ),
          const SizedBox(height: 20),
          if (next != null)
            Surface(
              padding: const EdgeInsets.all(20),
              child: Column(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  const Text('Намози навбатӣ', style: TextStyle(color: AppColors.muted, fontSize: 14)),
                  const SizedBox(height: 8),
                  Text('${prayerNames[next.key]}  ·  ${clock(next.time, city)}',
                      style: const TextStyle(fontSize: 32, fontWeight: FontWeight.w700, letterSpacing: -0.8)),
                  const SizedBox(height: 6),
                  Text('баъд аз ${timeLeft(next.time.difference(now))}',
                      style: const TextStyle(color: AppColors.accent, fontSize: 14, fontWeight: FontWeight.w500)),
                ],
              ),
            ),
          const SizedBox(height: 12),
          GridView.count(
            crossAxisCount: 3,
            shrinkWrap: true,
            physics: const NeverScrollableScrollPhysics(),
            mainAxisSpacing: 8,
            crossAxisSpacing: 8,
            childAspectRatio: 1.05,
            children: [
              for (final k in prayers)
                _PrayerTile(
                  name: prayerNames[k]!,
                  icon: _icons[k]!,
                  time: clock(today[k], city),
                  active: next?.key == k && next?.time == today[k],
                  dim: k == 'sunrise',
                ),
            ],
          ),
          if (polar) ...[
            const SizedBox(height: 12),
            const Text('Дар ин шаҳр ҳоло шаби қутбӣ ё рӯзи қутбӣ аст — баъзе вақтҳоро аз масҷиди наздик пурсед.',
                style: TextStyle(color: AppColors.muted, fontSize: 13, height: 1.5)),
          ],
          const SectionTitle('Ҳафтаи оянда'),
          Surface(
            padding: const EdgeInsets.symmetric(vertical: 6),
            child: SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              padding: const EdgeInsets.symmetric(horizontal: 14),
              child: _WeekTable(city: city),
            ),
          ),
          const SizedBox(height: 20),
          const Text(
            'Ҳисоб: усули Лигаи ҷаҳонии исломӣ (Бомдод 18°, Хуфтан 17°), Аср аз рӯи мазҳаби ҳанафӣ. '
            'Вақт метавонад аз ҷадвали масҷиди шумо 1–2 дақиқа фарқ кунад.',
            style: TextStyle(color: AppColors.faint, fontSize: 12.5, height: 1.55),
          ),
        ],
      ),
    );
  }
}

class _PrayerTile extends StatelessWidget {
  const _PrayerTile({required this.name, required this.icon, required this.time, required this.active, required this.dim});

  final String name;
  final IconData icon;
  final String time;
  final bool active;
  final bool dim;

  @override
  Widget build(BuildContext context) {
    final fg = active ? AppColors.background : AppColors.text;
    return Opacity(
      opacity: dim && !active ? 0.6 : 1,
      child: Container(
        padding: const EdgeInsets.all(14),
        decoration: BoxDecoration(
          color: active ? AppColors.text : AppColors.surface,
          borderRadius: BorderRadius.circular(18),
        ),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            Icon(icon, size: 20, color: active ? fg : AppColors.accent),
            const Spacer(),
            Text(name,
                maxLines: 1,
                overflow: TextOverflow.ellipsis,
                style: TextStyle(fontSize: 12.5, color: active ? fg : AppColors.muted)),
            const SizedBox(height: 2),
            Text(time,
                style: TextStyle(
                    fontSize: 22, fontWeight: FontWeight.w700, color: fg, fontFeatures: const [FontFeature.tabularFigures()])),
          ],
        ),
      ),
    );
  }
}

class _WeekTable extends StatelessWidget {
  const _WeekTable({required this.city});

  final PrayerCity city;

  @override
  Widget build(BuildContext context) {
    const head = TextStyle(color: AppColors.faint, fontSize: 12);
    const cell = TextStyle(fontSize: 14, fontFeatures: [FontFeature.tabularFigures()]);
    return Table(
      defaultColumnWidth: const IntrinsicColumnWidth(),
      children: [
        TableRow(children: [
          const _Cell('Рӯз', head),
          for (final k in prayers) _Cell(prayerNames[k]!, head),
        ]),
        for (var i = 0; i < 7; i++)
          () {
            final day = localDay(city, i);
            final times = prayerTimes(day, city);
            final label = i == 0
                ? 'Имрӯз'
                : '${_weekdays[day.weekday - 1]}, ${day.day.toString().padLeft(2, '0')}.${day.month.toString().padLeft(2, '0')}';
            final style = i == 0 ? cell.copyWith(fontWeight: FontWeight.w700) : cell;
            return TableRow(children: [
              _Cell(label, style),
              for (final k in prayers)
                _Cell(clock(times[k], city), k == 'sunrise' ? style.copyWith(color: AppColors.muted) : style),
            ]);
          }(),
      ],
    );
  }
}

class _Cell extends StatelessWidget {
  const _Cell(this.text, this.style);

  final String text;
  final TextStyle style;

  @override
  Widget build(BuildContext context) => Padding(
        padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 10),
        child: Text(text, style: style),
      );
}

class _CityPicker extends StatefulWidget {
  const _CityPicker({required this.current});

  final String current;

  @override
  State<_CityPicker> createState() => _CityPickerState();
}

class _CityPickerState extends State<_CityPicker> {
  var _search = '';

  @override
  Widget build(BuildContext context) {
    final cities = prayerCities.keys.where((c) => c.toLowerCase().contains(_search.toLowerCase())).toList();
    return SizedBox(
      height: MediaQuery.of(context).size.height * 0.75,
      child: Column(
        children: [
          Padding(
            padding: EdgeInsets.fromLTRB(20, 0, 20, 8),
            child: TextField(
              autofocus: false,
              decoration: const InputDecoration(
                hintText: 'Шаҳр',
                prefixIcon: Icon(Icons.search_rounded, size: 22),
                fillColor: AppColors.raised,
              ),
              onChanged: (v) => setState(() => _search = v.trim()),
            ),
          ),
          Expanded(
            child: ListView.builder(
              padding: EdgeInsets.only(bottom: MediaQuery.of(context).viewInsets.bottom + 16),
              itemCount: cities.length,
              itemBuilder: (context, index) {
                final city = cities[index];
                final selected = city == widget.current;
                return ListTile(
                  contentPadding: const EdgeInsets.symmetric(horizontal: 24),
                  title: Text(city, style: TextStyle(fontWeight: selected ? FontWeight.w600 : FontWeight.w400)),
                  trailing: selected ? const Icon(Icons.check_rounded, color: AppColors.accent) : null,
                  onTap: () => Navigator.pop(context, city),
                );
              },
            ),
          ),
        ],
      ),
    );
  }
}
