import 'package:material_ui/material_ui.dart';

import '../api.dart';
import '../format.dart';
import '../session.dart';
import '../theme.dart';
import '../widgets.dart';

const questionTopics = {
  'documents': 'Ҳуҷҷатҳо ва патент',
  'work': 'Кор ва маош',
  'housing': 'Манзил',
  'health': 'Саломатӣ',
  'money': 'Пул ва интиқол',
  'travel': 'Роҳ ва чипта',
  'life': 'Зиндагӣ дар Русия',
  'other': 'Дигар',
};

class QuestionsScreen extends StatefulWidget {
  const QuestionsScreen({super.key});

  @override
  State<QuestionsScreen> createState() => _QuestionsScreenState();
}

class _QuestionsScreenState extends State<QuestionsScreen> {
  var _search = '';
  String? _topic;
  var _version = 0;

  Future<void> _ask() async {
    final question = await showModalBottomSheet<Map<String, dynamic>>(
      context: context,
      isScrollControlled: true,
      builder: (_) => const _AskForm(),
    );
    if (question == null || !mounted) return;
    toast(context, 'Савол нашр шуд');
    await _open(question['id']);
  }

  Future<void> _open(int id) async {
    await Navigator.of(context).push(slideRoute(QuestionDetailScreen(id: id)));
    if (mounted) setState(() => _version++);
  }

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: const BackBar(),
        floatingActionButton: FloatingActionButton.extended(
          onPressed: _ask,
          backgroundColor: AppColors.text,
          foregroundColor: AppColors.background,
          elevation: 0,
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(16)),
          icon: const Icon(Icons.add_rounded),
          label: const Text('Савол додан', style: TextStyle(fontWeight: FontWeight.w600)),
        ),
        body: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const PageTitle('Саволу ҷавоб'),
            SearchBox(hint: 'Ҷустуҷӯ дар саволҳо', onChanged: (v) => setState(() => _search = v)),
            PillRow(children: [
              Pill('Ҳама', selected: _topic == null, onTap: () => setState(() => _topic = null)),
              for (final MapEntry(:key, :value) in questionTopics.entries)
                Pill(value, selected: _topic == key, onTap: () => setState(() => _topic = key)),
            ]),
            const SizedBox(height: 16),
            Expanded(
              child: PagedList(
                key: ValueKey(_version),
                path: '/questions/',
                query: {
                  if (_search.isNotEmpty) 'search': _search,
                  'topic': ?_topic,
                },
                gap: 10,
                emptyIcon: Icons.forum_outlined,
                emptyText: 'Ҳоло савол нест. Аввалин шуда пурсед.',
                itemBuilder: (context, q) => _QuestionCard(question: q, onTap: () => _open(q['id'])),
              ),
            ),
          ],
        ),
      );
}

class _QuestionCard extends StatelessWidget {
  const _QuestionCard({required this.question, required this.onTap});

  final Map question;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final answers = question['answers_count'] as int? ?? 0;
    final solved = question['solved'] == true;
    return Surface(
      onTap: onTap,
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Meta([question['topic_label'], question['city']], color: AppColors.faint, size: 12),
          const SizedBox(height: 6),
          Text(question['title'] ?? '',
              maxLines: 3,
              overflow: TextOverflow.ellipsis,
              style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w600, height: 1.3)),
          const SizedBox(height: 12),
          Row(
            children: [
              Icon(solved ? Icons.check_circle_rounded : Icons.chat_bubble_outline_rounded,
                  size: 16, color: solved ? AppColors.accent : AppColors.muted),
              const SizedBox(width: 6),
              Text(answers == 0 ? 'Ҷавоб нест' : '$answers ҷавоб',
                  style: TextStyle(color: solved ? AppColors.accent : AppColors.muted, fontSize: 13)),
              const Spacer(),
              Text(ago(question['active_at'] ?? question['created_at']),
                  style: const TextStyle(color: AppColors.faint, fontSize: 12)),
            ],
          ),
        ],
      ),
    );
  }
}

class QuestionDetailScreen extends StatefulWidget {
  const QuestionDetailScreen({super.key, required this.id});

  final int id;

  @override
  State<QuestionDetailScreen> createState() => _QuestionDetailScreenState();
}

class _QuestionDetailScreenState extends State<QuestionDetailScreen> {
  final _answer = TextEditingController();
  Map<String, dynamic>? _data;
  String? _error;
  bool _sending = false;

  @override
  void initState() {
    super.initState();
    _load();
  }

  @override
  void dispose() {
    _answer.dispose();
    super.dispose();
  }

  Future<void> _load() async {
    setState(() => _error = null);
    try {
      final data = await Api.instance.get('/questions/${widget.id}/');
      if (mounted) setState(() => _data = Map<String, dynamic>.from(data));
    } on ApiException catch (e) {
      if (mounted) setState(() => _error = e.message);
    }
  }

  Future<void> _send() async {
    final text = _answer.text.trim();
    if (text.length < 5) {
      toast(context, 'Ҷавоб ҳадди ақал 5 ҳарф бошад');
      return;
    }
    setState(() => _sending = true);
    try {
      await Api.instance.post('/questions/${widget.id}/answers/', {'body': text});
      _answer.clear();
      if (mounted) FocusScope.of(context).unfocus();
      await _load();
    } on ApiException catch (e) {
      if (mounted) toast(context, e.message);
    } finally {
      if (mounted) setState(() => _sending = false);
    }
  }

  Future<void> _like(Map answer) async {
    try {
      final res = await Api.instance.post('/questions/answers/${answer['id']}/like/');
      if (mounted) {
        setState(() {
          answer['likes'] = res['likes'];
          answer['liked'] = res['liked'];
        });
      }
    } on ApiException catch (e) {
      if (mounted) toast(context, e.message);
    }
  }

  Future<void> _best(Map answer) async {
    try {
      await Api.instance.post('/questions/answers/${answer['id']}/best/');
      await _load();
    } on ApiException catch (e) {
      if (mounted) toast(context, e.message);
    }
  }

  @override
  Widget build(BuildContext context) {
    final data = _data;
    if (data == null) {
      return Scaffold(
        appBar: const BackBar(),
        body: _error != null ? ErrorView(message: _error!, onRetry: _load) : const Spinner(),
      );
    }
    final answers = (data['answers'] as List? ?? []).cast<Map<String, dynamic>>();
    final canAnswer = data['mine'] != true && Session.instance.loggedIn;
    final canChoose = data['can_choose_best'] == true;
    final body = (data['body'] as String?) ?? '';

    return Scaffold(
      appBar: const BackBar(),
      bottomNavigationBar: !canAnswer
          ? null
          : SafeArea(
              child: Padding(
                padding: EdgeInsets.fromLTRB(16, 8, 16, 12 + MediaQuery.of(context).viewInsets.bottom),
                child: Row(
                  crossAxisAlignment: CrossAxisAlignment.end,
                  children: [
                    Expanded(
                      child: TextField(
                        controller: _answer,
                        minLines: 1,
                        maxLines: 5,
                        maxLength: 3000,
                        buildCounter: (_, {required currentLength, required isFocused, maxLength}) => null,
                        textCapitalization: TextCapitalization.sentences,
                        decoration: const InputDecoration(hintText: 'Ҷавоби шумо'),
                      ),
                    ),
                    const SizedBox(width: 8),
                    SizedBox(
                      width: 52,
                      height: 52,
                      child: IconButton.filled(
                        onPressed: _sending ? null : _send,
                        style: IconButton.styleFrom(
                          backgroundColor: AppColors.text,
                          foregroundColor: AppColors.background,
                          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(14)),
                        ),
                        icon: _sending
                            ? const Spinner(size: 18, color: AppColors.background)
                            : const Icon(Icons.arrow_upward_rounded),
                      ),
                    ),
                  ],
                ),
              ),
            ),
      body: RefreshIndicator(
        color: AppColors.text,
        backgroundColor: AppColors.raised,
        onRefresh: _load,
        child: ListView(
          physics: const AlwaysScrollableScrollPhysics(parent: BouncingScrollPhysics()),
          padding: const EdgeInsets.fromLTRB(20, 8, 20, 32),
          children: [
            Meta([data['topic_label'], data['city']], color: AppColors.muted),
            const SizedBox(height: 10),
            Text(data['title'] ?? '',
                style: const TextStyle(fontSize: 24, fontWeight: FontWeight.w700, letterSpacing: -0.4, height: 1.25)),
            if (body.isNotEmpty) ...[
              const SizedBox(height: 12),
              SelectableText(body, style: const TextStyle(fontSize: 15.5, height: 1.6, color: AppColors.muted)),
            ],
            const SizedBox(height: 12),
            Meta([data['name'], ago(data['created_at'])], color: AppColors.faint, size: 12.5),
            SectionTitle(answers.isEmpty ? 'Ҳоло ҷавоб нест' : '${answers.length} ҷавоб'),
            for (final answer in answers)
              Padding(
                padding: const EdgeInsets.only(bottom: 10),
                child: _AnswerCard(
                  answer: answer,
                  canChoose: canChoose,
                  onLike: () => _like(answer),
                  onBest: () => _best(answer),
                ),
              ),
          ],
        ),
      ),
    );
  }
}

class _AnswerCard extends StatelessWidget {
  const _AnswerCard({required this.answer, required this.canChoose, required this.onLike, required this.onBest});

  final Map answer;
  final bool canChoose;
  final VoidCallback onLike;
  final VoidCallback onBest;

  @override
  Widget build(BuildContext context) {
    final best = answer['best'] == true;
    final liked = answer['liked'] == true;
    final mine = answer['mine'] == true;
    return Container(
      padding: const EdgeInsets.all(18),
      decoration: BoxDecoration(
        color: best ? AppColors.accentSoft : AppColors.surface,
        borderRadius: BorderRadius.circular(20),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          if (best)
            const Padding(
              padding: EdgeInsets.only(bottom: 10),
              child: Row(
                children: [
                  Icon(Icons.check_circle_rounded, size: 16, color: AppColors.accent),
                  SizedBox(width: 6),
                  Text('Ҷавоби беҳтарин',
                      style: TextStyle(color: AppColors.accent, fontSize: 13, fontWeight: FontWeight.w600)),
                ],
              ),
            ),
          SelectableText(answer['body'] ?? '', style: const TextStyle(fontSize: 15, height: 1.6)),
          const SizedBox(height: 12),
          Row(
            children: [
              Expanded(
                child: Meta([answer['by_asker'] == true ? '${answer['name']} (муаллиф)' : answer['name'], ago(answer['created_at'])],
                    color: AppColors.faint, size: 12.5),
              ),
              if (canChoose && !mine)
                IconButton(
                  onPressed: onBest,
                  tooltip: best ? 'Бекор кардан' : 'Беҳтарин',
                  visualDensity: VisualDensity.compact,
                  icon: Icon(best ? Icons.check_circle_rounded : Icons.check_circle_outline_rounded,
                      size: 20, color: best ? AppColors.accent : AppColors.muted),
                ),
              GestureDetector(
                onTap: mine ? null : onLike,
                behavior: HitTestBehavior.opaque,
                child: Padding(
                  padding: const EdgeInsets.symmetric(horizontal: 6, vertical: 8),
                  child: Row(
                    children: [
                      Icon(liked ? Icons.favorite_rounded : Icons.favorite_border_rounded,
                          size: 18, color: liked ? AppColors.danger : AppColors.muted),
                      const SizedBox(width: 4),
                      Text('${answer['likes'] ?? 0}', style: const TextStyle(color: AppColors.muted, fontSize: 13)),
                    ],
                  ),
                ),
              ),
            ],
          ),
        ],
      ),
    );
  }
}

class _AskForm extends StatefulWidget {
  const _AskForm();

  @override
  State<_AskForm> createState() => _AskFormState();
}

class _AskFormState extends State<_AskForm> {
  final _title = TextEditingController();
  final _body = TextEditingController();
  final _city = TextEditingController(text: Session.instance.user?['city'] as String? ?? '');
  var _topic = 'other';
  bool _busy = false;
  String? _error;

  @override
  void dispose() {
    _title.dispose();
    _body.dispose();
    _city.dispose();
    super.dispose();
  }

  Future<void> _save() async {
    if (_title.text.trim().length < 10) {
      setState(() => _error = 'Саволро пурратар нависед (ҳадди ақал 10 ҳарф).');
      return;
    }
    setState(() {
      _busy = true;
      _error = null;
    });
    try {
      final question = await Api.instance.post('/questions/', {
        'topic': _topic,
        'title': _title.text.trim(),
        'body': _body.text.trim(),
        'city': _city.text.trim(),
      });
      if (mounted) Navigator.pop(context, Map<String, dynamic>.from(question));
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

  @override
  Widget build(BuildContext context) => Padding(
        padding: EdgeInsets.fromLTRB(20, 0, 20, MediaQuery.of(context).viewInsets.bottom + 24),
        child: SingleChildScrollView(
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.stretch,
            mainAxisSize: MainAxisSize.min,
            children: [
              const Text('Савол додан', style: TextStyle(fontSize: 24, fontWeight: FontWeight.w700, letterSpacing: -0.4)),
              _label('Мавзӯъ'),
              Wrap(
                spacing: 8,
                runSpacing: 8,
                children: [
                  for (final MapEntry(:key, :value) in questionTopics.entries)
                    Pill(value,
                        selected: _topic == key, background: AppColors.raised, onTap: () => setState(() => _topic = key)),
                ],
              ),
              _label('Савол'),
              TextField(
                controller: _title,
                maxLength: 150,
                textCapitalization: TextCapitalization.sentences,
                decoration: const InputDecoration(hintText: 'Масалан: Патентро чӣ тавр дароз кунам?', fillColor: AppColors.raised),
              ),
              _label('Тафсилот (ихтиёрӣ)'),
              TextField(
                controller: _body,
                minLines: 3,
                maxLines: 6,
                maxLength: 3000,
                textCapitalization: TextCapitalization.sentences,
                decoration: const InputDecoration(fillColor: AppColors.raised),
              ),
              _label('Шаҳр (ихтиёрӣ)'),
              TextField(controller: _city, decoration: const InputDecoration(fillColor: AppColors.raised)),
              if (_error != null) ...[
                const SizedBox(height: 14),
                Text(_error!, style: const TextStyle(color: AppColors.danger, fontSize: 13.5)),
              ],
              const SizedBox(height: 22),
              FilledButton(
                onPressed: _busy ? null : _save,
                child: _busy ? const Spinner(size: 20, color: AppColors.background) : const Text('Нашр кардан'),
              ),
            ],
          ),
        ),
      );
}
