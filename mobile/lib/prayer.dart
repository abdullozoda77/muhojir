import 'dart:math' as math;

import 'package:shared_preferences/shared_preferences.dart';

typedef PrayerCity = ({double lat, double lng, int utc});

const prayerCities = <String, PrayerCity>{
  'Москва': (lat: 55.76, lng: 37.62, utc: 3),
  'Санкт-Петербург': (lat: 59.94, lng: 30.31, utc: 3),
  'Екатеринбург': (lat: 56.84, lng: 60.61, utc: 5),
  'Новосибирск': (lat: 55.03, lng: 82.92, utc: 7),
  'Казань': (lat: 55.79, lng: 49.12, utc: 3),
  'Краснодар': (lat: 45.04, lng: 38.98, utc: 3),
  'Самара': (lat: 53.2, lng: 50.15, utc: 4),
  'Нижний Новгород': (lat: 56.33, lng: 44.0, utc: 3),
  'Ростов-на-Дону': (lat: 47.24, lng: 39.71, utc: 3),
  'Тюмень': (lat: 57.15, lng: 65.53, utc: 5),
  'Челябинск': (lat: 55.16, lng: 61.4, utc: 5),
  'Уфа': (lat: 54.74, lng: 55.97, utc: 5),
  'Красноярск': (lat: 56.01, lng: 92.89, utc: 7),
  'Пермь': (lat: 58.01, lng: 56.25, utc: 5),
  'Воронеж': (lat: 51.67, lng: 39.18, utc: 3),
  'Волгоград': (lat: 48.71, lng: 44.51, utc: 3),
  'Омск': (lat: 54.99, lng: 73.37, utc: 6),
  'Саратов': (lat: 51.53, lng: 46.03, utc: 4),
  'Тольятти': (lat: 53.51, lng: 49.42, utc: 4),
  'Иркутск': (lat: 52.29, lng: 104.28, utc: 8),
  'Ярославль': (lat: 57.63, lng: 39.87, utc: 3),
  'Хабаровск': (lat: 48.48, lng: 135.08, utc: 10),
  'Владивосток': (lat: 43.12, lng: 131.89, utc: 10),
  'Оренбург': (lat: 51.77, lng: 55.1, utc: 5),
  'Томск': (lat: 56.48, lng: 84.95, utc: 7),
  'Кемерово': (lat: 55.35, lng: 86.09, utc: 7),
  'Новокузнецк': (lat: 53.76, lng: 87.12, utc: 7),
  'Рязань': (lat: 54.63, lng: 39.74, utc: 3),
  'Астрахань': (lat: 46.35, lng: 48.04, utc: 4),
  'Пенза': (lat: 53.2, lng: 45.0, utc: 3),
  'Липецк': (lat: 52.61, lng: 39.59, utc: 3),
  'Киров': (lat: 58.6, lng: 49.66, utc: 3),
  'Тула': (lat: 54.19, lng: 37.62, utc: 3),
  'Калининград': (lat: 54.71, lng: 20.51, utc: 2),
  'Курск': (lat: 51.73, lng: 36.19, utc: 3),
  'Ставрополь': (lat: 45.04, lng: 41.97, utc: 3),
  'Сочи': (lat: 43.6, lng: 39.73, utc: 3),
  'Тверь': (lat: 56.86, lng: 35.9, utc: 3),
  'Барнаул': (lat: 53.35, lng: 83.78, utc: 7),
  'Ульяновск': (lat: 54.32, lng: 48.4, utc: 4),
  'Набережные Челны': (lat: 55.74, lng: 52.4, utc: 3),
  'Иваново': (lat: 57.0, lng: 40.97, utc: 3),
  'Брянск': (lat: 53.24, lng: 34.36, utc: 3),
  'Белгород': (lat: 50.6, lng: 36.59, utc: 3),
  'Сургут': (lat: 61.25, lng: 73.4, utc: 5),
  'Нижневартовск': (lat: 60.94, lng: 76.57, utc: 5),
  'Новый Уренгой': (lat: 66.08, lng: 76.63, utc: 5),
  'Якутск': (lat: 62.03, lng: 129.73, utc: 9),
  'Калуга': (lat: 54.51, lng: 36.26, utc: 3),
  'Владимир': (lat: 56.13, lng: 40.41, utc: 3),
  'Смоленск': (lat: 54.78, lng: 32.05, utc: 3),
  'Чебоксары': (lat: 56.15, lng: 47.25, utc: 3),
  'Махачкала': (lat: 42.98, lng: 47.5, utc: 3),
  'Архангельск': (lat: 64.54, lng: 40.54, utc: 3),
  'Мурманск': (lat: 68.97, lng: 33.07, utc: 3),
  'Вологда': (lat: 59.22, lng: 39.89, utc: 3),
  'Череповец': (lat: 59.13, lng: 37.9, utc: 3),
  'Магнитогорск': (lat: 53.41, lng: 58.98, utc: 5),
  'Подольск': (lat: 55.43, lng: 37.54, utc: 3),
  'Балашиха': (lat: 55.8, lng: 37.94, utc: 3),
  'Химки': (lat: 55.89, lng: 37.43, utc: 3),
  'Мытищи': (lat: 55.91, lng: 37.73, utc: 3),
  'Люберцы': (lat: 55.68, lng: 37.89, utc: 3),
  'Королёв': (lat: 55.92, lng: 37.82, utc: 3),
  'Красногорск': (lat: 55.82, lng: 37.33, utc: 3),
  'Одинцово': (lat: 55.68, lng: 37.28, utc: 3),
  'Домодедово': (lat: 55.44, lng: 37.77, utc: 3),
  'Серпухов': (lat: 54.91, lng: 37.41, utc: 3),
  'Коломна': (lat: 55.1, lng: 38.77, utc: 3),
  'Электросталь': (lat: 55.78, lng: 38.45, utc: 3),
  'Душанбе': (lat: 38.56, lng: 68.79, utc: 5),
  'Хуҷанд': (lat: 40.28, lng: 69.62, utc: 5),
  'Бохтар': (lat: 37.84, lng: 68.78, utc: 5),
  'Кӯлоб': (lat: 37.91, lng: 69.78, utc: 5),
};

const prayers = ['fajr', 'sunrise', 'dhuhr', 'asr', 'maghrib', 'isha'];

const prayerNames = {
  'fajr': 'Бомдод',
  'sunrise': 'Тулӯи офтоб',
  'dhuhr': 'Пешин',
  'asr': 'Аср',
  'maghrib': 'Шом',
  'isha': 'Хуфтан',
};

const _fajrAngle = 18.0;
const _ishaAngle = 17.0;
const _asrShadow = 2.0;
const _offsetMinutes = {'fajr': -1.0, 'sunrise': -1.0, 'dhuhr': 0.0, 'asr': 1.5, 'maghrib': 1.0, 'isha': 1.5};

double _rad(double d) => d * math.pi / 180;
double _deg(double r) => r * 180 / math.pi;
double _fix(double a, double b) => ((a % b) + b) % b;

double _julian(int year, int month, int day) {
  if (month <= 2) {
    year -= 1;
    month += 12;
  }
  final a = year ~/ 100;
  final b = 2 - a + a ~/ 4;
  return (365.25 * (year + 4716)).floorToDouble() + (30.6001 * (month + 1)).floorToDouble() + day + b - 1524.5;
}

({double decl, double eqt}) _sun(double jd) {
  final d = jd - 2451545.0;
  final g = _fix(357.529 + 0.98560028 * d, 360);
  final q = _fix(280.459 + 0.98564736 * d, 360);
  final l = _fix(q + 1.915 * math.sin(_rad(g)) + 0.02 * math.sin(_rad(2 * g)), 360);
  final e = 23.439 - 0.00000036 * d;
  final ra = _fix(_deg(math.atan2(math.cos(_rad(e)) * math.sin(_rad(l)), math.cos(_rad(l)))) / 15, 24);
  return (decl: _deg(math.asin(math.sin(_rad(e)) * math.sin(_rad(l)))), eqt: q / 15 - ra);
}

Map<String, DateTime?> prayerTimes(DateTime day, PrayerCity city) {
  final lat = city.lat;
  final lng = city.lng;
  final jd = _julian(day.year, day.month, day.day) - lng / (15 * 24);
  double noon(double t) => _fix(12 - _sun(jd + t / 24).eqt, 24);
  double angleTime(double angle, double t, [bool before = false]) {
    final decl = _sun(jd + t / 24).decl;
    final cos = (-math.sin(_rad(angle)) - math.sin(_rad(decl)) * math.sin(_rad(lat))) /
        (math.cos(_rad(decl)) * math.cos(_rad(lat)));
    final span = _deg(math.acos(cos)) / 15;
    return noon(t) + (before ? -span : span);
  }

  double asrTime(double t) {
    final decl = _sun(jd + t / 24).decl;
    final angle = -_deg(math.atan(1 / (_asrShadow + math.tan(_rad((lat - decl).abs())))));
    return angleTime(angle, t);
  }

  var h = {'fajr': 5.0, 'sunrise': 6.0, 'dhuhr': 12.0, 'asr': 13.0, 'maghrib': 18.0, 'isha': 18.0};
  for (var i = 0; i < 2; i++) {
    h = {
      'fajr': angleTime(_fajrAngle, h['fajr']!, true),
      'sunrise': angleTime(0.833, h['sunrise']!, true),
      'dhuhr': noon(h['dhuhr']!) + 2 / 60,
      'asr': asrTime(h['asr']!),
      'maghrib': angleTime(0.833, h['maghrib']!),
      'isha': angleTime(_ishaAngle, h['isha']!),
    };
  }

  if (h['sunrise']!.isFinite && h['maghrib']!.isFinite) {
    final night = 24 - (h['maghrib']! - h['sunrise']!);
    final fajrMax = _fajrAngle / 60 * night;
    final ishaMax = _ishaAngle / 60 * night;
    if (!h['fajr']!.isFinite || h['sunrise']! - h['fajr']! > fajrMax) h['fajr'] = h['sunrise']! - fajrMax;
    if (!h['isha']!.isFinite || h['isha']! - h['maghrib']! > ishaMax) h['isha'] = h['maghrib']! + ishaMax;
  }

  final midnight = DateTime.utc(day.year, day.month, day.day);
  return {
    for (final k in prayers)
      k: h[k]!.isFinite
          ? midnight.add(Duration(minutes: ((h[k]! - lng / 15) * 60 + _offsetMinutes[k]!).round()))
          : null,
  };
}

DateTime localDay(PrayerCity city, [int offsetDays = 0]) {
  final local = DateTime.now().toUtc().add(Duration(hours: city.utc));
  return DateTime.utc(local.year, local.month, local.day + offsetDays);
}

String clock(DateTime? time, PrayerCity city) {
  if (time == null) return '—';
  final local = time.toUtc().add(Duration(hours: city.utc));
  return '${local.hour.toString().padLeft(2, '0')}:${local.minute.toString().padLeft(2, '0')}';
}

({String key, DateTime time})? nextPrayer(PrayerCity city, [DateTime? now]) {
  now ??= DateTime.now();
  for (final offset in [0, 1]) {
    final times = prayerTimes(localDay(city, offset), city);
    for (final k in prayers) {
      final time = times[k];
      if (k != 'sunrise' && time != null && time.isAfter(now)) return (key: k, time: time);
    }
  }
  return null;
}

String timeLeft(Duration left) {
  final minutes = left.inMinutes < 0 ? 0 : (left.inSeconds / 60).round();
  final h = minutes ~/ 60;
  final m = minutes % 60;
  return h > 0 ? '$h соату $m дақиқа' : '$m дақиқа';
}

const _store = 'prayer-city';

Future<String> savedPrayerCity(String? fallback) async {
  final prefs = await SharedPreferences.getInstance();
  final saved = prefs.getString(_store);
  if (saved != null && prayerCities.containsKey(saved)) return saved;
  return prayerCities.containsKey(fallback) ? fallback! : 'Москва';
}

Future<void> savePrayerCity(String city) async {
  final prefs = await SharedPreferences.getInstance();
  await prefs.setString(_store, city);
}
