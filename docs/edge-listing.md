# Microsoft Edge Add-ons listing (copy/paste)

## Name
Learn2Practice — AI Quiz Generator for YouTube

## Short description (max 132 chars)
Turn any YouTube video into an AI practice quiz. Instant MCQs with answers and explanations — study smarter.

## Detailed description
Turn any YouTube video into a practice quiz in seconds.

How it works:
1. Open a YouTube video you want to learn from.
2. Click the red "Generate Quiz" button on the page.
3. The extension reads the video's transcript.
4. AI generates a quiz with easy, medium, and hard questions.
5. Answer the questions and see your score with correct answers.

Features:
• Works with videos that have captions (including auto-generated)
• AI-generated multiple choice and scenario-based questions
• Instant scoring and answer explanations
• Clean quiz panel right on YouTube
• Also works in Chrome, Brave and other Chromium browsers (Edge Add-ons package is the same file)

Perfect for students, self-learners, and anyone who wants to test their understanding of educational videos.

Privacy: the transcript is used only to generate your quiz. Nothing is stored, sold, or shared. See the privacy policy for details.

## Category
Education

## Language
English

## Notes for certification (paste into the "Notes for testing" box)
Free extension, no sign-in required.

To test:
1. Open any YouTube video that has captions (and whose YouTube "Show transcript" button works).
2. Click the red "Generate Quiz" button on the right side of the page.
3. Wait ~10-20 seconds: a quiz panel opens with AI-generated questions. Answer them and click "Submit Quiz" to see the score.

Permissions:
- youtube.com content script: shows the "Generate Quiz" button and reads the transcript of the current video only after the user clicks it.
- Host permission for https://educraft-six.vercel.app/*: sends the transcript text to our backend to generate quiz questions using Google's Gemini API.
- No browsing history, analytics, or personal data is collected.

## Assets (upload from this repo)
- Extension package: `dist/Learn2Practice-store.zip`
- Store logo (300x300): `dist/store-assets/logo-300.png`
- Screenshot (1280x800): `dist/store-assets/screenshot-1280x800.png`

## URLs
- Privacy policy: https://utsav2437.github.io/educraft/
- Website (optional): https://educraft-six.vercel.app
- Source code: https://github.com/utsav2437/educraft
- Support contact: YOUR_EMAIL@example.com
