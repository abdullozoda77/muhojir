import 'package:material_ui/material_ui.dart';
import 'package:url_launcher/url_launcher.dart';

import '../format.dart';
import '../theme.dart';
import '../widgets.dart';

class NewsScreen extends StatelessWidget {
  const NewsScreen({super.key});

  @override
  Widget build(BuildContext context) => Scaffold(
        appBar: const BackBar(),
        body: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            const PageTitle('Хабарҳо'),
            Expanded(
              child: PagedList(
                path: '/documents/news/',
                gap: 10,
                emptyIcon: Icons.newspaper_outlined,
                emptyText: 'Ҳоло хабар нест.',
                itemBuilder: (context, news) => NewsCard(news: news),
              ),
            ),
          ],
        ),
      );
}

class NewsCard extends StatelessWidget {
  const NewsCard({super.key, required this.news});

  final Map news;

  @override
  Widget build(BuildContext context) {
    final summary = (news['summary'] as String?) ?? '';
    return Surface(
      onTap: () => Navigator.of(context).push(slideRoute(NewsDetailScreen(news: news))),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Text(day(news['published_at'] ?? news['created_at']),
              style: const TextStyle(color: AppColors.faint, fontSize: 12)),
          const SizedBox(height: 6),
          Text(news['title'] ?? '',
              maxLines: 3,
              overflow: TextOverflow.ellipsis,
              style: const TextStyle(fontSize: 16, fontWeight: FontWeight.w600, height: 1.3)),
          if (summary.isNotEmpty) ...[
            const SizedBox(height: 6),
            Text(summary,
                maxLines: 3,
                overflow: TextOverflow.ellipsis,
                style: const TextStyle(color: AppColors.muted, fontSize: 14, height: 1.5)),
          ],
        ],
      ),
    );
  }
}

class NewsDetailScreen extends StatelessWidget {
  const NewsDetailScreen({super.key, required this.news});

  final Map news;

  @override
  Widget build(BuildContext context) {
    final summary = (news['summary'] as String?) ?? '';
    final source = (news['source_url'] as String?) ?? '';
    return Scaffold(
      appBar: const BackBar(),
      body: ListView(
        physics: const BouncingScrollPhysics(),
        padding: const EdgeInsets.fromLTRB(20, 8, 20, 32),
        children: [
          Text(day(news['published_at'] ?? news['created_at']),
              style: const TextStyle(color: AppColors.muted, fontSize: 13)),
          const SizedBox(height: 10),
          Text(news['title'] ?? '',
              style: const TextStyle(fontSize: 28, fontWeight: FontWeight.w700, letterSpacing: -0.6, height: 1.15)),
          if (summary.isNotEmpty) ...[
            const SizedBox(height: 14),
            Text(summary, style: const TextStyle(color: AppColors.muted, fontSize: 17, height: 1.55)),
          ],
          const SizedBox(height: 24),
          const Divider(),
          const SizedBox(height: 24),
          SelectableText(news['body'] ?? '', style: const TextStyle(fontSize: 16, height: 1.7)),
          if (source.isNotEmpty) ...[
            const SizedBox(height: 28),
            OutlinedButton.icon(
              onPressed: () => launchUrl(Uri.parse(source), mode: LaunchMode.externalApplication),
              icon: const Icon(Icons.open_in_new_rounded, size: 18),
              label: const Text('Манбаъ'),
            ),
          ],
        ],
      ),
    );
  }
}
