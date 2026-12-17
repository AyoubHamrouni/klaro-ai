# Klaro AI

Klaro AI turns study material into a workspace for reading, listening, practice, and focused review. Start with pasted notes or an imported document, then move between a summary, key terms, audio, flashcards, quizzes, a mind map, and focus tools.

## Built for Master Faster 3.0

Klaro AI was created for the **Master Faster 3.0 Hackathon**, in the **Education** track. The project explores how one study tool can make learning material easier to approach, review, and remember.

### The problem

Dense notes and long readings can be difficult to work through, especially for learners who benefit from clearer text, fewer distractions, or help breaking a task into manageable steps. A basic summary can shorten the reading, but it does not always help a learner decide what to review or how to check their understanding.

### The approach

Klaro turns study material into a set of connected study activities: a summary and key terms for orientation, audio and visual views for different ways to engage with the material, and flashcards, quizzes, and a session checklist for practice. Focus tools such as a Pomodoro timer, reading ruler, and dyslexia-friendly font option support different study preferences.

| Hackathon goal | How Klaro addresses it |
|---|---|
| Education access | Offers several ways to review the same study material. |
| Learner needs | Includes reading, focus, and active-recall tools in one workspace. |
| Creative learning experience | Connects a summary to audio, flashcards, quizzes, and a mind map. |
| Practical use | Lets learners start from their own notes or documents. |

Klaro is a learning aid, not a measure of academic performance. The time and learning benefits depend on the material and the person using it.

## Screenshots

The screenshots show the main study flow and its available tools.

<table>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/home.png" alt="Klaro AI home screen with study text input and learning tools" width="100%" />
      <p><strong>Start a study session</strong><br />Paste material or import a document, check the word count, and generate a study workspace.</p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/summary.png" alt="Study workspace showing a summary and session guide" width="100%" />
      <p><strong>Summary and session guide</strong><br />Read the generated summary and use the right sidebar to track progress and choose a next step.</p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/key-terms.png" alt="Searchable key terms shown as cards" width="100%" />
      <p><strong>Key terms</strong><br />Search the concepts extracted from the study material and review their definitions.</p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/listen-audio.png" alt="Audio player with study text for following along" width="100%" />
      <p><strong>Listen</strong><br />Play the summary, change playback speed, and follow along with the text.</p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/flashcards.png" alt="Flashcard question with an answer reveal" width="100%" />
      <p><strong>Flashcards</strong><br />Practice recall with question and answer cards generated from the session.</p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/quiz.png" alt="Multiple-choice quiz based on the study material" width="100%" />
      <p><strong>Quiz</strong><br />Answer multiple-choice questions and see your score as you progress.</p>
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/screenshots/mind-map.png" alt="Visual mind map of ideas from the study material" width="100%" />
      <p><strong>Mind map</strong><br />Explore a visual arrangement of the topic and related concepts.</p>
    </td>
    <td width="50%">
      <img src="docs/screenshots/focus-tools.png" alt="Focus tools including a timer, reading ruler, font option, and study chat" width="100%" />
      <p><strong>Focus tools</strong><br />Use the Pomodoro timer, reading ruler, dyslexia-friendly font option, and study chat.</p>
    </td>
  </tr>
</table>

## What you can do

- **Create a study session:** paste text or import PDF, TXT, and CSV files. Input is limited to 5,000 words.
- **Review a summary and key terms:** generated from the supplied material, with a searchable key-term list.
- **Listen to the summary:** use text-to-speech playback controls and follow-along text. Audio generation requires an ElevenLabs API key.
- **Practice recall:** review flashcards and answer a multiple-choice quiz.
- **Explore a mind map:** view concepts from the study session as a visual map.
- **Set up a focus session:** use a Pomodoro timer, reading ruler, font-size controls, Atkinson Hyperlegible font option, and light/dark appearance settings. The palette control also offers a black, blue, and purple logo-inspired color mode.
- **Review recent sessions:** the study history is kept in browser storage on the current device.
- **Ask the study chat:** ask questions with the current study summary as context.

The AI backend uses Gemini and can fall back to configured OpenRouter models. If no provider key is configured or providers fail, some generation endpoints return local fallback content. That fallback is for trying the app; it is not a substitute for provider-generated analysis. Text-to-speech is unavailable without an ElevenLabs key.

Study history is stored in the browser on the device where it was created. When you generate a study session, the text is sent to the Klaro API and, when configured, the selected AI provider. There is no account-based sync in this version.

## Run locally

### Requirements

- Node.js 20 or later
- npm
- Git

### Install

```bash
git clone https://github.com/AyoubHamrouni/klaro-ai.git
cd klaro-ai
npm install
npm install --prefix server
```

### Configure the API

Create `server/.env`. At least one AI provider key is needed for provider-generated study content. Gemini is the default provider; OpenRouter is used as a fallback when configured.

```env
GEMINI_API_KEY=your_gemini_api_key
OPENROUTER_API_KEY=your_openrouter_api_key
ELEVENLABS_API_KEY=your_elevenlabs_api_key
PORT=3001
FRONTEND_ORIGIN=http://localhost:5173
```

Get provider keys from [Google AI Studio](https://aistudio.google.com/), [OpenRouter](https://openrouter.ai/), and [ElevenLabs](https://elevenlabs.io/). The ElevenLabs key is optional and only needed for speech generation. Keep real keys out of source control.

Create a project-root `.env` so the Vite app can reach the local API:

```env
VITE_API_URL=http://localhost:3001
```

### Start the app

```bash
npm run dev
```

This starts the Vite frontend and Express API together:

- App: <http://localhost:5173>
- API health check: <http://localhost:3001/health>

Keep the terminal open while using the app. If you change environment variables, restart the dev servers.

## API overview

The Express server exposes these routes:

| Route | Method | Purpose |
|---|---|---|
| `/health` | GET | Check that the API is responding. |
| `/study-bundle` | POST | Generate the main study session bundle. |
| `/summarize` | POST | Generate a summary and key terms. |
| `/decompose` | POST | Turn a summary into short study tasks. |
| `/generate-quiz` | POST | Generate a multiple-choice quiz. |
| `/mindmap` | POST | Generate a mind map from a summary. |
| `/chat` | POST | Ask a question with study context. |
| `/text-to-speech` | POST | Generate audio; requires ElevenLabs configuration. |
| `/extract-source` | POST | Extract text from supported public links. |
| `/process-document` | POST | Server-side document processing endpoint. |

## Built with

- React, TypeScript, and Vite
- Tailwind CSS, Radix UI, and shadcn-style components
- Express for the API
- Google Gemini and OpenRouter for text generation
- ElevenLabs for optional text-to-speech

## Deployment

The repository includes a Dockerfile for building the frontend and serving it from the Express app. The container listens on the `PORT` environment variable (8080 by default in the image). Configure AI provider keys in the deployment environment; do not commit them. The repository also contains a `cloudbuild.yaml` example that may need project-specific Google Cloud service names and storage settings before use.

## Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for contribution steps. Please open an issue or pull request for bugs, fixes, and feature ideas.

## License

Klaro AI is released under the [MIT License](LICENSE).

## Acknowledgments

- **Master Faster 3.0** for the hackathon and Education track.
- **Google AI Studio**, **OpenRouter**, and **ElevenLabs** for the services used by the app.
- The **React**, **TypeScript**, and open-source UI communities for the tools Klaro is built with.
