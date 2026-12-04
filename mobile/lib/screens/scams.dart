import 'package:material_ui/material_ui.dart';
import 'package:flutter/services.dart';

import '../api.dart';
import '../format.dart';
import '../session.dart';
import '../theme.dart';
import '../widgets.dart';

const scamKinds = {
  'phone': 'Рақами телефон',
  'telegram': 'Telegram',
  'website': 'Сайт',
  'card': 'Корти бонкӣ',
  'office': 'Идора ё шахс',
  'other': 'Дигар',
};

const scamSchemes = {
  'patent': 'Патент ва ҳуҷҷатҳо',
  'job': 'Кор',
  'housing': 'Манзил',
  'tickets': 'Чипта',
  'money': 'Интиқоли пул ва қарз',
  'ban': '«Бекор кардани манъ»',
  'other': 'Дигар',
};

class ScamsScreen extends StatefulWidget {
  const ScamsScreen({super.key});

  @override
  State<ScamsScreen> createState() => _ScamsScreenState();
}

class _ScamsScreenState extends State<ScamsScreen> {
  final _check = TextEditingController();
  String? _kind;
  Map<String, dynamic>? _result;
  String? _checkError;
  bool _checking = false;

  @override
  void dispose() {
    _check.dispose();
    super.dispose();
  }

  Future<void> _run() async {
    final q = _check.text.trim();
    if (q.isEmpty) return;
    FocusScope.of(context).unfocus();
    setState(() {
      _checking = true;
      _checkError = null;
      _result = null;
    });
    try {
      final data = await Api.instance.get('/scams/check/', {'q': q});
      if (mounted) setState(() => _result = Map<String, dynamic>.from(data));
    } on ApiException catch (e) {
      if (mounted) setState(() => _checkError = e.message);
    } finally {
      if (mounted) setState(() => _checking = false);
    }
  }

  Future<void> _report() async {
    final sent = await showModalBottomSheet<bool>(
      context: context,
      isScrollControlled: true,
      builder: (_) => _ReportForm(value: _check.text.trim()),
    );
    if (sent == true && mounted) toast(context, 'Ташаккур! Муҳаррир тафтиш карда, нашр мекунад.');
  }

  Widget _checkCard() {
    final result = _result!;
    final found = result['found'] == true;
    final count = result['count'] as int? ?? 0;
    final color = found ? AppColors.danger : AppColors.accent;
    return Container(
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        color: found ? AppColors.dangerSoft : AppColors.accentSoft,
        borderRadius: BorderRadius.circular(20),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Icon(found ? Icons.gpp_bad_outlined : Icons.verified_user_outlined, color: color, size: 22),
              const SizedBox(width: 10),
              Expanded(
                child: Text(
                  found ? 'Эҳтиёт! $count шикоят ёфт шуд' : 'Дар базаи мо шикоят нест',
                  style: TextStyle(color: color, fontSize: 15, fontWeight: FontWeight.w600),
                ),
              ),
            ],
          ),
          const SizedBox(height: 8),
          Text(
            found
                ? 'Ба ин рақам ё ҳисоб пул нафиристед.'
                : 'Ин кафолат нест — пеш аз пардохт ҳуҷҷат ва шартномаро талаб кунед.',
            style: const TextStyle(color: AppColors.muted, fontSize: 13.5, height: 1.5),
          ),
          if (found) ...[
            const SizedBox(height: 12),
            for (final scam in (result['results'] as List).cast<Map<String, dynamic>>())
              Padding(padding: const EdgeInsets.only(top: 8), child: _ScamCard(scam: scam, background: AppColors.surface)),
          ],
        ],
      ),
    );
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: const BackBar(),
        floatingActionButton: Session.instance.loggedIn
            ? FloatingActionButton.extended(
                onPressed: _report,
                backgroundColor: AppColors.text,
                foregroundColor: AppColors.background,
                elevation: 0,
                shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
                icon: const Icon(Icons.campaign_outlined),
                label: const Text('Хабар додан', style: TextStyle(fontWeight: FontWeight.w600)),
              )
            : null,
        body: PagedList(
          path: '/scams/',
          query: {'kind': ?_kind},
          gap: 10,
          emptyIcon: Icons.shield_outlined,
          emptyText: 'Ҳоло огоҳӣ нест.',
          itemBuilder: (context, scam) => _ScamCard(scam: scam),
          header: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              const Text('Қаллобон',
                  style: TextStyle(fontSize: 30, fontWeight: FontWeight.w700, letterSpacing: -0.6, height: 1.1)),
              const SizedBox(height: 8),
              const Text('Рақам, Telegram, сайт ё кортро пеш аз пардохт санҷед.',
                  style: TextStyle(color: AppColors.muted, fontSize: 14.5, height: 1.5)),
              const SizedBox(height: 16),
              Row(
                children: [
                  Expanded(
                    child: TextField(
                      controller: _check,
                      textInputAction: TextInputAction.search,
                      onSubmitted: (_) => _run(),
                      decoration: const InputDecoration(
                        hintText: '+7 900 …, @username, сайт',
                        prefixIcon: Icon(Icons.search_rounded, size: 22),
                      ),
                    ),
                  ),
                  const SizedBox(width: 8),
                  SizedBox(
                    height: 54,
                    child: FilledButton(
                      onPressed: _checking ? null : _run,
                      style: FilledButton.styleFrom(minimumSize: const Size(88, 54)),
                      child: _checking ? const Spinner(size: 18, color: AppColors.background) : const Text('Санҷиш'),
                    ),
                  ),
                ],
              ),
              if (_checkError != null) ...[
                const SizedBox(height: 10),
                Text(_checkError!, style: const TextStyle(color: AppColors.danger, fontSize: 13.5)),
              ],
              if (_result != null) ...[const SizedBox(height: 14), _checkCard()],
              const SizedBox(height: 28),
              const Text('Огоҳиҳои охирин', style: TextStyle(fontSize: 17, fontWeight: FontWeight.w600)),
              const SizedBox(height: 12),
              SizedBox(
                height: 38,
                child: ListView(
                  scrollDirection: Axis.horizontal,
                  children: [
                    Pill('Ҳама', selected: _kind == null, onTap: () => setState(() => _kind = null)),
                    for (final MapEntry(:key, :value) in scamKinds.entries) ...[
                      const SizedBox(width: 8),
                      Pill(value, selected: _kind == key, onTap: () => setState(() => _kind = key)),
                    ],
                  ],
                ),
              ),
              const SizedBox(height: 14),
            ],
          ),
        ),
      );
}

class _ScamCard extends StatelessWidget {
  const _ScamCard({required this.scam, this.background = AppColors.surface});

  final Map scam;
  final Color background;

  @override
  Widget build(BuildContext context) {
    final reports = scam['reports'] as int? ?? 1;
    final lost = scam['lost_amount'] as num?;
    return Material(
      color: background,
      borderRadius: BorderRadius.circular(20),
      child: InkWell(
        borderRadius: BorderRadius.circular(20),
        onLongPress: () {
          Clipboard.setData(ClipboardData(text: '${scam['value']}'));
          toast(context, 'Нусха гирифта шуд');
        },
        child: Padding(
          padding: const EdgeInsets.all(18),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Row(
                children: [
                  Expanded(child: Meta([scam['kind_label'], scam['scheme_label']], color: AppColors.faint, size: 12)),
                  Text(ago(scam['created_at']), style: const TextStyle(color: AppColors.faint, fontSize: 12)),
                ],
              ),
              const SizedBox(height: 6),
              SelectableText(scam['value'] ?? '',
                  style: const TextStyle(fontSize: 17, fontWeight: FontWeight.w700, color: AppColors.danger)),
              const SizedBox(height: 8),
              Text(scam['description'] ?? '',
                  maxLines: 5,
                  overflow: TextOverflow.ellipsis,
                  style: const TextStyle(color: AppColors.muted, fontSize: 14, height: 1.5)),
              if (reports > 1 || lost != null || (scam['city'] as String? ?? '').isNotEmpty) ...[
                const SizedBox(height: 10),
                Meta([
                  scam['city'],
                  if (lost != null && lost > 0) 'зарар ${money(lost)} ₽',
                  if (reports > 1) '$reports шикоят',
                ], color: AppColors.faint, size: 12.5),
              ],
            ],
          ),
        ),
      ),
    );
  }
}

class _ReportForm extends StatefulWidget {
  const _ReportForm({required this.value});

  final String value;

  @override
  State<_ReportForm> createState() => _ReportFormState();
}

class _ReportFormState extends State<_ReportForm> {
  late final _value = TextEditingController(text: widget.value);
  final _description = TextEditingController();
  final _city = TextEditingController(text: Session.instance.user?['city'] as String? ?? '');
  final _lost = TextEditingController();
  var _kind = 'phone';
  var _scheme = 'other';
  bool _busy = false;
  String? _error;

  @override
  void dispose() {
    _value.dispose();
    _description.dispose();
    _city.dispose();
    _lost.dispose();
    super.dispose();
  }

  Future<void> _save() async {
    if (_value.text.trim().length < 3) {
      setState(() => _error = 'Рақам, ном ё суроғаро нависед.');
      return;
    }
    if (_description.text.trim().length < 20) {
      setState(() => _error = 'Чӣ ҳодиса рӯй дод? Ҳадди ақал 20 ҳарф нависед.');
      return;
    }
    setState(() {
      _busy = true;
      _error = null;
    });
    try {
      await Api.instance.post('/scams/', {
        'kind': _kind,
        'value': _value.text.trim(),
        'scheme': _scheme,
        'description': _description.text.trim(),
        'city': _city.text.trim(),
        'lost_amount': int.tryParse(_lost.text.replaceAll(' ', '')),
      });
      if (mounted) Navigator.pop(context, true);
    } on ApiException catch (e) {
      if (mounted) setState(() => _error = e.message);
    } finally {
      if (mounted) setState(() => _busy = false);
    }
  }

  Widget _label(String text) => Padding(
        padding: const EdgeInsets.only(top: 22, bottom: 10),
        child: Text(text, style: const TextStyle(color: AppColors.muted, fontSize: 13)),
      );

  Widget _pills(Map<String, String> items, String selected, ValueChanged<String> onTap) => Wrap(
        spacing: 8,
        runSpacing: 8,
        children: [
          for (final MapEntry(:key, :value) in items.entries)
            Pill(value, selected: selected == key, background: AppColors.raised, onTap: () => onTap(key)),
        ],
      );

  @override
  Widget build(BuildContext context) => Padding(
        padding: EdgeInsets.fromLTRB(20, 0, 20, MediaQuery.of(context).viewInsets.bottom + 24),
        child: SingleChildScrollView(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            mainAxisSize: MainAxisSize.min,
            children: [
              const Text('Дар бораи қаллоб хабар диҳед',
                  style: TextStyle(fontSize: 24, fontWeight: FontWeight.w700, letterSpacing: -0.4)),
              const SizedBox(height: 6),
              const Text('Пас аз тафтиши муҳаррир ҳама мебинанд. Номи шумо нишон дода намешавад.',
                  style: TextStyle(color: AppColors.muted, fontSize: 13.5, height: 1.5)),
              _label('Чӣ'),
              _pills(scamKinds, _kind, (k) => setState(() => _kind = k)),
              const SizedBox(height: 12),
              TextField(
                controller: _value,
                maxLength: 200,
                decoration: const InputDecoration(hintText: 'Рақам, @username, сайт ё корт', fillColor: AppColors.raised),
              ),
              _label('Дар бораи чӣ фиреб доданд'),
              _pills(scamSchemes, _scheme, (k) => setState(() => _scheme = k)),
              _label('Чӣ шуд'),
              TextField(
                controller: _description,
                minLines: 3,
                maxLines: 6,
                maxLength: 2000,
                textCapitalization: TextCapitalization.sentences,
                decoration: const InputDecoration(fillColor: AppColors.raised),
              ),
              _label('Шаҳр ва зарар (ихтиёрӣ)'),
              Row(
                children: [
                  Expanded(
                    child: TextField(
                      controller: _city,
                      decoration: const InputDecoration(hintText: 'Шаҳр', fillColor: AppColors.raised),
                    ),
                  ),
                  const SizedBox(width: 8),
                  Expanded(
                    child: TextField(
                      controller: _lost,
                      keyboardType: TextInputType.number,
                      inputFormatters: [FilteringTextInputFormatter.digitsOnly],
                      decoration: const InputDecoration(hintText: 'Зарар, ₽', fillColor: AppColors.raised),
                    ),
                  ),
                ],
              ),
              if (_error != null) ...[
                const SizedBox(height: 14),
                Text(_error!, style: const TextStyle(color: AppColors.danger, fontSize: 13.5)),
              ],
              const SizedBox(height: 22),
              FilledButton(
                onPressed: _busy ? null : _save,
                child: _busy ? const Spinner(size: 20, color: AppColors.background) : const Text('Фиристодан'),
              ),
            ],
          ),
        ),
      );
}
