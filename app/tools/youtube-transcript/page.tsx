import type { Metadata } from 'next'
import { jsonLd } from '@/lib/json-ld'
import { FrontendHeader } from '@/components/frontend/header'
import { FrontendFooter } from '@/components/frontend/footer'
import { TranscriptToolClient } from '@/components/tools/transcript-tool-client'
import {
  Sparkles,
  CheckCircle2,
  HelpCircle,
  Cpu,
  Layers,
  ShieldCheck,
  Zap,
  Globe2,
  FileCheck2,
} from 'lucide-react'

export const dynamic = 'force-dynamic'

export const metadata: Metadata = {
  title: 'YouTube Transcript Generator | Free AI Video-to-Text & Summaries',
  description:
    'Extract accurate transcripts and AI summaries from YouTube and Facebook videos for free. Download SRT, VTT, or TXT subtitles with timestamps in seconds. No software required.',
  keywords: [
    'YouTube transcript generator',
    'free YouTube transcript',
    'YouTube to text',
    'video transcript generator',
    'Facebook video transcript',
    'AI video summary',
    'download YouTube subtitles SRT',
    'YouTube transcription tool online',
  ],
  alternates: {
    canonical: '/tools/youtube-transcript',
  },
  openGraph: {
    title: 'YouTube Transcript Generator | Free AI Video-to-Text & Summaries',
    description:
      'Extract accurate transcripts and AI summaries from YouTube and Facebook videos for free. Download SRT, VTT, or TXT subtitles with timestamps in seconds.',
    type: 'website',
  },
}

export default function YouTubeTranscriptPage() {
  const faqSchema = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: [
      {
        '@type': 'Question',
        name: 'What is a YouTube transcript?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'A YouTube transcript is a written text conversion of all spoken words and dialogue contained in a video recording. It allows people to read, search, and reference video content rather than having to watch through the entire playback. Most transcripts also include helpful time markers indicating exactly when each sentence was spoken.',
        },
      },
      {
        '@type': 'Question',
        name: 'How do I create a YouTube transcript?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Creating a transcript is effortlessly accomplished by pasting your public video link into the search box on this page. Once you click the generate button, our automated system retrieves existing caption tracks or transcribes the audio soundtrack directly. The final text displays in moments, ready for reading, copying, or downloading.',
        },
      },
      {
        '@type': 'Question',
        name: 'How can I use a YouTube transcript for faster review?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Reading text is significantly faster than listening to spoken speech at standard conversational speed. By skimming through a written transcript, you can quickly spot relevant facts, figures, or arguments without scrubbing across the video timeline. This makes reviewing lengthy podcast interviews, lectures, and product teardowns vastly more productive.',
        },
      },
      {
        '@type': 'Question',
        name: 'How can I use a YouTube transcript to create a summary?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Once the transcript is generated, you can easily review the core takeaways and extract main points to draft a short digest. You can also switch on our built-in summary tab to view automatic bullet points detailing the essential conclusions. This enables you to understand thirty minutes of video dialogue in under two minutes of reading.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I use a YouTube transcript for notes?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes, transcripts provide an exceptional starting point for revision notes, university study guides, and meeting minutes. You can extract direct quotes, highlight vital data, and paste sections into your favourite note-taking programme such as Notion or Obsidian. It eliminates the distraction of taking rushed handwritten notes whilst trying to follow a fast-paced presentation.',
        },
      },
      {
        '@type': 'Question',
        name: 'Does the transcript include timestamps?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes, each spoken line is tagged with its chronological start time by default to make navigation simple. If you prefer unpunctuated continuous prose for an article or revision leaflet, you can switch timestamps off using the toolbar toggle. This allows you to tailor the visual presentation to suit your specific writing or editing workflow.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I edit the YouTube transcript?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Once generated, you can copy the text straight into your preferred word processor, including Microsoft Word, Google Docs, or Pages. From there, you are free to adjust terminology, correct unusual proper nouns, or reformat headings as you see fit. You can also edit timing coordinates before uploading subtitle files to your video editing timeline.',
        },
      },
      {
        '@type': 'Question',
        name: 'How long does it take to generate a YouTube transcript?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'For the vast majority of standard videos, the complete transcription finishes in under five seconds. Exceptionally long recordings or high-definition live streams may require slightly longer if our AI engine needs to transcribe raw audio from scratch. Even in those instances, the turnaround time represents a tiny fraction of the original video duration.',
        },
      },
      {
        '@type': 'Question',
        name: 'Is it possible to translate a YouTube transcript?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes, our system accommodates transcription and caption tracks across more than one hundred international languages, including French, German, Spanish, Arabic, and Hindi. If the publisher uploaded multiple language captions, you can easily access the translated text for your study. You can then download the resulting subtitles to share with an international audience or research team.',
        },
      },
      {
        '@type': 'Question',
        name: 'Can I download the YouTube transcript?',
        acceptedAnswer: {
          '@type': 'Answer',
          text: 'Yes, you can save your finished transcript in several industry-standard file formats with one click. Choose plain text (TXT) for clean reading, or download SubRip (SRT) and WebVTT (VTT) if you intend to add captions to video editing projects. Every downloaded file is clean, unwatermarked, and entirely free of restrictions.',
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
        <div className="border-b border-border bg-gradient-to-b from-muted/50 via-background to-background py-10 md:py-16">
          <div className="container mx-auto max-w-5xl px-4 space-y-6">
            <div className="text-center space-y-3">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-primary/10 text-primary text-xs font-semibold uppercase tracking-wider">
                <Sparkles className="h-3.5 w-3.5" />
                <span>Unified Video Transcription Suite</span>
              </div>

              {/* H1 Requirement */}
              <h1 className="text-3xl md:text-5xl font-extrabold tracking-tight text-foreground">
                YouTube Transcript Generator
              </h1>

              {/* 2-3 sentence introductory paragraph */}
              <p className="text-muted-foreground text-sm md:text-base max-w-2xl mx-auto leading-relaxed">
                Welcome to our free YouTube video transcription suite, built to turn spoken audio into clear text instantly.
                Simply paste any public YouTube video or Short link above to extract timestamps, read full scripts,
                and generate concise summaries. Everything runs smoothly in your browser without requiring software
                downloads or account sign-ups.
              </p>
            </div>

            {/* Interactive Tool Component */}
            <div className="pt-2">
              <TranscriptToolClient platform="youtube" />
            </div>
          </div>
        </div>

        {/* Content Section with strict H2 / H3 / H4 structure */}
        <div className="container mx-auto max-w-4xl px-4 py-12 md:py-16 space-y-12">
          {/* H2: Free YouTube Transcript Generator Features */}
          <section className="space-y-6">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground border-b border-border/70 pb-3 flex items-center gap-2">
              <Zap className="h-6 w-6 text-primary" />
              <span>Free YouTube Transcript Generator Features</span>
            </h2>

            <p className="text-muted-foreground text-base leading-relaxed">
              Our online generator delivers rapid speech-to-text extraction designed for students, researchers, and
              digital publishers. You can review lengthy tutorials, pull precise quotes for articles, and study
              complicated material at your own comfortable pace. The entire platform remains completely free of charge,
              giving you unlimited access across all your favourite devices.
            </p>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-2">
              {/* H3: Free and Easy YouTube Transcripts and Summaries */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-2">
                <h3 className="text-lg font-bold text-foreground">
                  Free and Easy YouTube Transcripts and Summaries
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Extracting dialogue from online videos should never be complicated or time-consuming. You simply drop
                  your link into the bar, select your preferences, and receive a tidy transcript within moments. You can
                  also produce concise bullet-point summaries to grasp the essential points without watching the entire
                  recording.
                </p>
              </div>

              {/* H3: Accurate AI Transcription and Summarization */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-2">
                <h3 className="text-lg font-bold text-foreground">
                  Accurate AI Transcription and Summarization
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Whenever official video subtitles are unavailable, our speech recognition engine listens attentively
                  to the soundtrack to transcribe spoken dialogue accurately. The system filters out background hum and
                  distinguishes diverse regional accents with impressive clarity. This ensures you receive dependable notes
                  and quotes that you can trust for essays, reports, or blog articles.
                </p>
              </div>

              {/* H3: Secure and Private */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-2">
                <h3 className="text-lg font-bold text-foreground">Secure and Private</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  We value your personal privacy and never store your submitted video links or transcript outputs on remote
                  servers. All data processing occurs on the fly and vanishes as soon as you navigate away from the page.
                  You do not have to create an account, log in, or hand over personal details to use our utilities.
                </p>
              </div>

              {/* H3: High-Quality Transcripts and Summaries */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-2">
                <h3 className="text-lg font-bold text-foreground">
                  High-Quality Transcripts and Summaries
                </h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Every generated transcript features proper grammatical punctuation, natural sentence splits, and
                  coherent paragraph breaks for effortless reading. You can display sequential timestamps to pinpoint
                  specific remarks or switch them off for uninterrupted prose. The resulting text is cleanly formatted and
                  ready for instant transfer into your word processor or research database.
                </p>
              </div>

              {/* H3: Multi-Platform Support */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-2">
                <h3 className="text-lg font-bold text-foreground">Multi-Platform Support</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Whilst focused on YouTube videos, Shorts, and playlists, our transcription suite also features a dedicated Facebook companion tool.
                  If you need to convert Facebook videos, Reels, or Live streams into text, you can switch over with a single click.
                  Both tools share identical speed and accuracy, ensuring a dependable experience across all major video networks.
                </p>
              </div>

              {/* H3: No Software Needed! */}
              <div className="p-5 rounded-xl border border-border bg-card space-y-2">
                <h3 className="text-lg font-bold text-foreground">No Software Needed!</h3>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  You never need to download heavy desktop software, install third-party phone apps, or clutter your web
                  browser with unverified extensions. Everything operates securely through your existing browser on
                  Windows, macOS, Linux, iOS, or Android. This protects your system storage and provides instant access
                  whether you are studying in a library or working on the go.
                </p>
              </div>
            </div>
          </section>

          {/* H2: AI-Powered YouTube Transcript Generator */}
          <section className="space-y-4 pt-4 border-t border-border">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
              <Cpu className="h-6 w-6 text-primary" />
              <span>AI-Powered YouTube Transcript Generator</span>
            </h2>

            <p className="text-muted-foreground text-base leading-relaxed">
              Modern machine learning algorithms have revolutionised how quickly and accurately spoken audio can be
              converted into written English. The neural model analyses conversational context to select appropriate
              vocabulary, technical terms, and correct grammatical phrasing. This eliminates hours of tedious manual
              typing and delivers readable transcripts in a matter of seconds.
            </p>

            <p className="text-muted-foreground text-base leading-relaxed">
              Beyond verbatim text generation, the built-in artificial intelligence identifies pivotal discussion points
              and condenses broad topics into bite-sized overviews. You can skim through key conclusions, check exact
              timing coordinates, and share summaries with colleagues without unnecessary friction. It transforms how
              researchers, students, and content teams absorb large volumes of educational media.
            </p>
          </section>

          {/* H2: How to Use Our YouTube Transcript Generator? */}
          <section className="space-y-4 pt-4 border-t border-border">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
              <Layers className="h-6 w-6 text-primary" />
              <span>How to Use Our YouTube Transcript Generator?</span>
            </h2>

            <p className="text-muted-foreground text-base leading-relaxed">
              Generating your first transcript requires just three basic steps that take only a few moments to complete.
              To begin, visit YouTube or Facebook, locate the recording you wish to transcribe, and copy its URL from
              your address bar or share dialogue. Please verify that the chosen video is set to public so our system can
              fetch its audio track without restrictions.
            </p>

            <p className="text-muted-foreground text-base leading-relaxed">
              Next, paste the copied address into the designated input box at the top of this page and click the
              generation button. Our system inspects available platform caption tracks first, falling back to neural
              speech recognition if native subtitles are absent. Within five seconds, your complete script appears
              neatly organised in the results box below.
            </p>

            <p className="text-muted-foreground text-base leading-relaxed">
              Finally, review your completed transcript and select how you would like to export or utilise it. You can
              copy the full text to your clipboard with a single click, or download formatted TXT, SRT, or VTT files for
              immediate editing. You can also toggle the AI summary view whenever you require quick bullet points for
              study notes or client briefs.
            </p>
          </section>

          {/* H2: Frequently Asked Questions */}
          <section className="space-y-6 pt-4 border-t border-border">
            <h2 className="text-2xl md:text-3xl font-bold tracking-tight text-foreground flex items-center gap-2">
              <HelpCircle className="h-6 w-6 text-primary" />
              <span>Frequently Asked Questions</span>
            </h2>

            <div className="space-y-6">
              {/* H4: 1 */}
              <div className="p-4 rounded-lg bg-muted/40 border border-border/60 space-y-1.5">
                <h4 className="text-base font-bold text-foreground">1. What is a YouTube transcript?</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  A YouTube transcript is a written text conversion of all spoken words and dialogue contained in a video
                  recording. It allows people to read, search, and reference video content rather than having to watch
                  through the entire playback. Most transcripts also include helpful time markers indicating exactly
                  when each sentence was spoken.
                </p>
              </div>

              {/* H4: 2 */}
              <div className="p-4 rounded-lg bg-muted/40 border border-border/60 space-y-1.5">
                <h4 className="text-base font-bold text-foreground">2. How do I create a YouTube transcript?</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Creating a transcript is effortlessly accomplished by pasting your public video link into the search
                  box on this page. Once you click the generate button, our automated system retrieves existing caption
                  tracks or transcribes the audio soundtrack directly. The final text displays in moments, ready for
                  reading, copying, or downloading.
                </p>
              </div>

              {/* H4: 3 */}
              <div className="p-4 rounded-lg bg-muted/40 border border-border/60 space-y-1.5">
                <h4 className="text-base font-bold text-foreground">
                  3. How can I use a YouTube transcript for faster review?
                </h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Reading text is significantly faster than listening to spoken speech at standard conversational speed.
                  By skimming through a written transcript, you can quickly spot relevant facts, figures, or arguments
                  without scrubbing across the video timeline. This makes reviewing lengthy podcast interviews,
                  lectures, and product teardowns vastly more productive.
                </p>
              </div>

              {/* H4: 4 */}
              <div className="p-4 rounded-lg bg-muted/40 border border-border/60 space-y-1.5">
                <h4 className="text-base font-bold text-foreground">
                  4. How can I use a YouTube transcript to create a summary?
                </h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Once the transcript is generated, you can easily review the core takeaways and extract main points to
                  draft a short digest. You can also switch on our built-in summary tab to view automatic bullet points
                  detailing the essential conclusions. This enables you to understand thirty minutes of video dialogue in
                  under two minutes of reading.
                </p>
              </div>

              {/* H4: 5 */}
              <div className="p-4 rounded-lg bg-muted/40 border border-border/60 space-y-1.5">
                <h4 className="text-base font-bold text-foreground">5. Can I use a YouTube transcript for notes?</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Yes, transcripts provide an exceptional starting point for revision notes, university study guides,
                  and meeting minutes. You can extract direct quotes, highlight vital data, and paste sections into your
                  favourite note-taking programme such as Notion or Obsidian. It eliminates the distraction of taking
                  rushed handwritten notes whilst trying to follow a fast-paced presentation.
                </p>
              </div>

              {/* H4: 6 */}
              <div className="p-4 rounded-lg bg-muted/40 border border-border/60 space-y-1.5">
                <h4 className="text-base font-bold text-foreground">6. Does the transcript include timestamps?</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Yes, each spoken line is tagged with its chronological start time by default to make navigation
                  simple. If you prefer unpunctuated continuous prose for an article or revision leaflet, you can switch
                  timestamps off using the toolbar toggle. This allows you to tailor the visual presentation to suit your
                  specific writing or editing workflow.
                </p>
              </div>

              {/* H4: 7 */}
              <div className="p-4 rounded-lg bg-muted/40 border border-border/60 space-y-1.5">
                <h4 className="text-base font-bold text-foreground">7. Can I edit the YouTube transcript?</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Once generated, you can copy the text straight into your preferred word processor, including Microsoft
                  Word, Google Docs, or Pages. From there, you are free to adjust terminology, correct unusual proper
                  nouns, or reformat headings as you see fit. You can also edit timing coordinates before uploading
                  subtitle files to your video editing timeline.
                </p>
              </div>

              {/* H4: 8 */}
              <div className="p-4 rounded-lg bg-muted/40 border border-border/60 space-y-1.5">
                <h4 className="text-base font-bold text-foreground">
                  8. How long does it take to generate a YouTube transcript?
                </h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  For the vast majority of standard videos, the complete transcription finishes in under five seconds.
                  Exceptionally long recordings or high-definition live streams may require slightly longer if our AI
                  engine needs to transcribe raw audio from scratch. Even in those instances, the turnaround time
                  represents a tiny fraction of the original video duration.
                </p>
              </div>

              {/* H4: 9 */}
              <div className="p-4 rounded-lg bg-muted/40 border border-border/60 space-y-1.5">
                <h4 className="text-base font-bold text-foreground">
                  9. Is it possible to translate a YouTube transcript?
                </h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Yes, our system accommodates transcription and caption tracks across more than one hundred
                  international languages, including French, German, Spanish, Arabic, and Hindi. If the publisher
                  uploaded multiple language captions, you can easily access the translated text for your study. You can
                  then download the resulting subtitles to share with an international audience or research team.
                </p>
              </div>

              {/* H4: 10 */}
              <div className="p-4 rounded-lg bg-muted/40 border border-border/60 space-y-1.5">
                <h4 className="text-base font-bold text-foreground">10. Can I download the YouTube transcript?</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  Yes, you can save your finished transcript in several industry-standard file formats with one click.
                  Choose plain text (TXT) for clean reading, or download SubRip (SRT) and WebVTT (VTT) if you intend to
                  add captions to video editing projects. Every downloaded file is clean, unwatermarked, and entirely
                  free of restrictions.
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
