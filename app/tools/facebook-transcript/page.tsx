import type { Metadata } from 'next'
import { jsonLd } from '@/lib/json-ld'
import { FrontendHeader } from '@/components/frontend/header'
import { FrontendFooter } from '@/components/frontend/footer'
import { TranscriptToolClient } from '@/components/tools/transcript-tool-client'
import {
  Sparkles,
  HelpCircle,
  Cpu,
  Layers,
  Zap,
} from 'lucide-react'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'Facebook Transcript Generator | Free AI Video-to-Text & Reels Subtitles',
  description:
    'Extract accurate transcripts and AI summaries from Facebook videos, Reels, and Live streams for free. Download SRT, VTT, or TXT subtitles with timestamps in seconds. No login needed.',
  keywords: [
    'Facebook transcript generator',
    'Facebook video to text',
    'Facebook reel transcript',
    'free Facebook transcript',
    'download Facebook subtitles SRT',
    'AI video transcription online',
    'Facebook video summary',
  ],
  alternates: {
    canonical: '/tools/facebook-transcript',
  },
  openGraph: {
    title: 'Facebook Transcript Generator | Free AI Video-to-Text & Reels Subtitles',
    description:
      'Extract accurate transcripts and AI summaries from Facebook videos, Reels, and Live streams for free. Download SRT, VTT, or TXT subtitles with timestamps in seconds.',
    type: 'website',
  },
}

export default function FacebookTranscriptPage() {
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'What is a Facebook video transcript?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'A Facebook video transcript is a full, word-for-word text record of the spoken dialogue and commentary in a Facebook recording. It allows users to read, study, and search video speech without having to play the full clip. Most transcripts feature precise timestamps indicating the exact second each phrase was spoken.',
        },
      },
      {
        '@type': 'Question',
        name: 'How do I get a transcript from a Facebook video?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Getting a transcript takes only moments by pasting your public Facebook video URL into the search bar above. Once you click the generate button, our system extracts native platform captions or runs automated speech recognition on the audio track. The complete written transcript appears immediately on your screen, ready for copying or saving.',
        },
      },
      {
        '@type': 'Question',
        name: 'Does this tool support Facebook Reels and Live streams?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes, this tool accommodates standard Facebook feed videos, public Reels, Watch clips, and completed Live broadcast replays. As long as the live event has ended and the recording is publicly viewable, our engine can process the audio track. Private videos or closed group posts cannot be accessed due to platform privacy restrictions.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I transcribe private Facebook videos?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'No, our online tool only works with publicly accessible Facebook links. Private group discussions, secret profiles, and age-gated clips cannot be fetched by our cloud transcription system. To transcribe a video, ensure its post privacy setting is configured to public view.',
        },
      },
      {
        '@type': 'Question',
        name: 'How can I use a Facebook transcript to create notes?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Transcripts make capturing quotes, discussion summaries, and webinar notes effortless. You can copy dialogue straight into digital notebooks like Notion or Evernote and highlight crucial takeaways. It completely removes the need to pause and rewind fast-talking presenters while taking handwritten notes.',
        },
      },
      {
        '@type': 'Question',
        name: 'Does the Facebook transcript include timestamps?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes, every spoken segment includes its exact chronological timestamp by default for straightforward navigation. If you need clean, flowing paragraphs for an essay or social media article, you can toggle timestamps off with one click. This gives you complete freedom to adapt the text format to match your project needs.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I edit the Facebook transcript?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes, after extracting your text, you can copy the full transcript into any word processor such as Microsoft Word or Google Docs. From there, you are free to polish sentences, adjust names, or add personal commentary. You can also edit subtitle timestamps before importing the final file into video editing software.',
        },
      },
      {
        '@type': 'Question',
        name: 'How long does it take to generate a Facebook transcript?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Standard Facebook videos and short Reels typically transcribe in less than five seconds. Extended live broadcasts or high-resolution uploads may require a few extra moments if our AI needs to process raw audio from scratch. In every scenario, the turnaround time is a small fraction of the total video duration.',
        },
      },
      {
        '@type': 'Question',
        name: 'Is it possible to translate a Facebook video transcript?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes, our platform accommodates transcription across more than one hundred international languages, including Spanish, French, German, and Urdu. When multi-language captions exist, you can easily inspect and copy the translated text for cross-border research. You can then export the subtitles to share with an international audience.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I download the Facebook transcript as an SRT or TXT file?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes, you can download your transcript in multiple standard file formats with a single click. Choose plain text (TXT) for quick reading, or download SubRip (SRT) and WebVTT (VTT) if you intend to add captions to video editing software. Every downloaded file is clean, unwatermarked, and completely free to use.',
        },
      },
    ],
  }

  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      <FrontendHeader />

      {/* JSON-LD Schema for SEO */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: jsonLd(faqSchema) }}
      />

      <main className="flex-1">
        {/* Hero Section */}
        <div className="border-b border-border bg-gradient-to-b from-blue-500/10 via-background to-background py-10 md:py-16">
          <div className="container mx-auto max-w-5xl px-4 space-y-6">
            <div className="text-center space-y-3">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-blue-500/10 text-blue-600 dark:text-blue-400 text-xs font-semibold uppercase tracking-wider">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Dedicated Facebook Transcription Tool</span>
              </div>

              {/* H1 */}
              <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-foreground">
                Facebook Transcript Generator
              </h1>

              {/* 2-3 sentence introductory paragraph */}
              <p className="text-muted-foreground text-sm md:text-base max-w-2xl mx-auto leading-relaxed">
                Transform any public Facebook video, Reel, or live stream replay into clean, readable text within seconds.
                Our automated tool extracts accurate timestamps, provides bulleted AI summaries, and exports subtitle files effortlessly.
                Everything works seamlessly inside your web browser without requiring software installations or account sign-ups.
              </p>
            </div>

            {/* Interactive Tool Component */}
            <div className="pt-2">
              <TranscriptToolClient platform="facebook" />
            </div>
          </div>
        </div>

        {/* Content Section with strict H2 / H3 / H4 structure */}
        <div className="container mx-auto max-w-4xl px-4 py-12 md:py-16 space-y-12">
          {/* H2: Free Facebook Video to Text Converter Features */}
          <section className="space-y-6">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground border-b border-border/70 pb-3 flex items-center gap-2">
              <Zap className="h-6 w-6 text-blue-600" />
              <span>Free Facebook Video to Text Converter Features</span>
            </h2>

            <p className="text-muted-foreground text-base leading-relaxed">
              Our dedicated Facebook converter delivers lightning-fast speech extraction tailored for content creators, journalists, and students.
              You can review long interview broadcasts, extract verbatim quotes for news stories, and document social discussions with total ease.
              The entire platform is freely accessible with no hidden subscription fees or credit card requirements.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              {/* H3: Free and Easy Facebook Transcripts and Summaries */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-2">
                <h3 className="text-lg font-bold text-foreground">
                  Free and Easy Facebook Transcripts and Summaries
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Converting spoken dialogue from Facebook content into clean text should never feel like a chore.
                  You simply paste the video link into the search bar, click generate, and view the formatted transcript within moments.
                  You can also produce concise bullet-point summaries to capture core highlights without watching the entire video.
                </p>
              </div>

              {/* H3: Accurate AI Transcription for Reels and Live Replays */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-2">
                <h3 className="text-lg font-bold text-foreground">
                  Accurate AI Transcription for Reels and Live Replays
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Because many Facebook videos and Reels do not feature native closed captions, our AI engine transcribes speech from scratch.
                  It intelligently filters out background noise and identifies varied conversational accents with high fidelity.
                  This ensures you receive dependable, clear text that you can quote directly in blog articles or research papers.
                </p>
              </div>

              {/* H3: Secure and Private */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-2">
                <h3 className="text-lg font-bold text-foreground">Secure and Private</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  We respect your privacy and never archive your submitted video links or downloaded transcripts on our servers.
                  All audio processing happens in real time and is permanently erased when you refresh or leave the session.
                  You are never asked to register an account, log in, or disclose personal details to use our service.
                </p>
              </div>

              {/* H3: High-Quality Transcripts and Subtitles */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-2">
                <h3 className="text-lg font-bold text-foreground">
                  High-Quality Transcripts and Subtitles
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Every generated transcript includes proper grammatical punctuation, natural sentence structures, and sensible paragraphing.
                  You can follow synchronized timestamps to locate specific soundbites or disable them for a smooth reading experience.
                  The resulting text is completely ready for immediate export into your favourite editing or note-taking apps.
                </p>
              </div>

              {/* H3: Multi-Platform Support */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-2">
                <h3 className="text-lg font-bold text-foreground">Multi-Platform Support</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Alongside this dedicated Facebook tool, our platform provides a specialised YouTube transcript generator.
                  If you need to transcribe YouTube videos, Shorts, or educational tutorials, you can switch over instantly.
                  Both tools share identical speed and reliability, delivering high-quality transcripts across all major video networks.
                </p>
              </div>

              {/* H3: No Software Needed! */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-2">
                <h3 className="text-lg font-bold text-foreground">No Software Needed!</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  You never have to install heavy desktop programmes, smartphone applications, or suspicious browser add-ons.
                  Everything operates through standard web technology directly in your browser on desktop, tablet, or mobile.
                  This saves valuable storage space and guarantees instant access wherever you happen to be working.
                </p>
              </div>
            </div>
          </section>

          {/* H2: AI-Powered Facebook Video Transcription */}
          <section className="space-y-4 pt-4 border-t border-border">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
              <Cpu className="h-6 w-6 text-blue-600" />
              <span>AI-Powered Facebook Video Transcription</span>
            </h2>

            <p className="text-muted-foreground text-base leading-relaxed">
              Cutting-edge neural speech models have made converting online video audio into accurate text remarkably fast and reliable.
              The system analyses contextual phrasing to select the right grammar, spelling, and specialised terminology automatically.
              This saves content creators and researchers countless hours that would otherwise be spent on manual transcription.
            </p>

            <p className="text-muted-foreground text-base leading-relaxed">
              Beyond standard verbatim transcripts, the built-in artificial intelligence condenses long discussions into digestible bullet summaries.
              You can quickly review key takeaways, verify timestamps, and repurpose quotes into social media updates or email newsletters.
              This turns lengthy Facebook videos into an accessible library of searchable, actionable written content.
            </p>
          </section>

          {/* H2: How to Use Our Facebook Transcript Generator? */}
          <section className="space-y-4 pt-4 border-t border-border">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
              <Layers className="h-6 w-6 text-blue-600" />
              <span>How to Use Our Facebook Transcript Generator?</span>
            </h2>

            <p className="text-muted-foreground text-base leading-relaxed">
              Extracting your first transcript takes only three effortless steps that anyone can complete in a few moments.
              First, open Facebook, locate the video or Reel you wish to transcribe, and copy its link from the browser bar or share menu.
              Please confirm that the video is set to public visibility so our automated engine can retrieve its audio stream without restrictions.
            </p>

            <p className="text-muted-foreground text-base leading-relaxed">
              Next, paste the copied link into the designated search bar at the top of this page and click the generation button.
              Our system checks for existing platform subtitles first, automatically employing neural speech recognition if native captions are missing.
              Within five seconds, your complete transcript appears neatly formatted in the interactive results panel below.
            </p>

            <p className="text-muted-foreground text-base leading-relaxed">
              Finally, inspect your completed transcript and select how you wish to export or save the text.
              You can copy the entire script to your clipboard with one click, or download formatted TXT, SRT, or VTT files for immediate editing.
              You can also toggle the AI summary view whenever you need rapid bullet points for revision or executive briefs.
            </p>
          </section>

          {/* H2: Frequently Asked Questions */}
          <section className="space-y-6 pt-4 border-t border-border">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
              <HelpCircle className="h-6 w-6 text-blue-600" />
              <span>Frequently Asked Questions</span>
            </h2>

            <div className="space-y-6">
              {/* H4: 1 */}
              <div className="p-4 rounded-lg bg-muted/40 border border-border/60 space-y-1.5">
                <h4 className="text-base font-bold text-foreground">1. What is a Facebook video transcript?</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  A Facebook video transcript is a full, word-for-word text record of the spoken dialogue and commentary in a Facebook recording.
                  It allows users to read, study, and search video speech without having to play the full clip.
                  Most transcripts feature precise timestamps indicating the exact second each phrase was spoken.
                </p>
              </div>

              {/* H4: 2 */}
              <div className="p-4 rounded-lg bg-muted/40 border border-border/60 space-y-1.5">
                <h4 className="text-base font-bold text-foreground">2. How do I get a transcript from a Facebook video?</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Getting a transcript takes only moments by pasting your public Facebook video URL into the search bar above.
                  Once you click the generate button, our system extracts native platform captions or runs automated speech recognition on the audio track.
                  The complete written transcript appears immediately on your screen, ready for copying or saving.
                </p>
              </div>

              {/* H4: 3 */}
              <div className="p-4 rounded-lg bg-muted/40 border border-border/60 space-y-1.5">
                <h4 className="text-base font-bold text-foreground">
                  3. Does this tool support Facebook Reels and Live streams?
                </h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Yes, this tool accommodates standard Facebook feed videos, public Reels, Watch clips, and completed Live broadcast replays.
                  As long as the live event has ended and the recording is publicly viewable, our engine can process the audio track.
                  Private videos or closed group posts cannot be accessed due to platform privacy restrictions.
                </p>
              </div>

              {/* H4: 4 */}
              <div className="p-4 rounded-lg bg-muted/40 border border-border/60 space-y-1.5">
                <h4 className="text-base font-bold text-foreground">
                  4. Can I transcribe private Facebook videos?
                </h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  No, our online tool only works with publicly accessible Facebook links.
                  Private group discussions, secret profiles, and age-gated clips cannot be fetched by our cloud transcription system.
                  To transcribe a video, ensure its post privacy setting is configured to public view.
                </p>
              </div>

              {/* H4: 5 */}
              <div className="p-4 rounded-lg bg-muted/40 border border-border/60 space-y-1.5">
                <h4 className="text-base font-bold text-foreground">5. How can I use a Facebook transcript to create notes?</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Transcripts make capturing quotes, discussion summaries, and webinar notes effortless.
                  You can copy dialogue straight into digital notebooks like Notion or Evernote and highlight crucial takeaways.
                  It completely removes the need to pause and rewind fast-talking presenters while taking handwritten notes.
                </p>
              </div>

              {/* H4: 6 */}
              <div className="p-4 rounded-lg bg-muted/40 border border-border/60 space-y-1.5">
                <h4 className="text-base font-bold text-foreground">6. Does the Facebook transcript include timestamps?</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Yes, every spoken segment includes its exact chronological timestamp by default for straightforward navigation.
                  If you need clean, flowing paragraphs for an essay or social media article, you can toggle timestamps off with one click.
                  This gives you complete freedom to adapt the text format to match your project needs.
                </p>
              </div>

              {/* H4: 7 */}
              <div className="p-4 rounded-lg bg-muted/40 border border-border/60 space-y-1.5">
                <h4 className="text-base font-bold text-foreground">7. Can I edit the Facebook transcript?</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Yes, after extracting your text, you can copy the full transcript into any word processor such as Microsoft Word or Google Docs.
                  From there, you are free to polish sentences, adjust names, or add personal commentary.
                  You can also edit subtitle timestamps before importing the final file into video editing software.
                </p>
              </div>

              {/* H4: 8 */}
              <div className="p-4 rounded-lg bg-muted/40 border border-border/60 space-y-1.5">
                <h4 className="text-base font-bold text-foreground">
                  8. How long does it take to generate a Facebook transcript?
                </h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Standard Facebook videos and short Reels typically transcribe in less than five seconds.
                  Extended live broadcasts or high-resolution uploads may require a few extra moments if our AI needs to process raw audio from scratch.
                  In every scenario, the turnaround time is a small fraction of the total video duration.
                </p>
              </div>

              {/* H4: 9 */}
              <div className="p-4 rounded-lg bg-muted/40 border border-border/60 space-y-1.5">
                <h4 className="text-base font-bold text-foreground">
                  9. Is it possible to translate a Facebook video transcript?
                </h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Yes, our platform accommodates transcription across more than one hundred international languages, including Spanish, French, German, and Urdu.
                  When multi-language captions exist, you can easily inspect and copy the translated text for cross-border research.
                  You can then export the subtitles to share with an international audience.
                </p>
              </div>

              {/* H4: 10 */}
              <div className="p-4 rounded-lg bg-muted/40 border border-border/60 space-y-1.5">
                <h4 className="text-base font-bold text-foreground">10. Can I download the Facebook transcript as an SRT or TXT file?</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Yes, you can download your transcript in multiple standard file formats with a single click.
                  Choose plain text (TXT) for quick reading, or download SubRip (SRT) and WebVTT (VTT) if you intend to add captions to video editing software.
                  Every downloaded file is clean, unwatermarked, and completely free to use.
                </p>
              </div>
            </div>
          </section>
        </div>
      </main>

      <FrontendFooter />
    </div>
  )
}
