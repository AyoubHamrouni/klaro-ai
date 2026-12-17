<div align="center">
  <img src="public/branding/logo.png" alt="Klaro AI logo" width="150" />
  <h1>Klaro AI 📚✨</h1>
  <p><em>The immersive study workspace for neurodivergent learners</em></p>
  <p><strong>Master Faster 3.0 Hackathon · Education Track</strong></p>
</div>

---

## 🏆 Hackathon Alignment: Master Faster 3.0

Klaro AI was created for the **Master Faster 3.0 Hackathon** in the **Education** track. The project explores how one workspace can help learners approach study material, review it in different ways, and choose a next step.

| Criteria | Klaro AI implementation |
| :--- | :--- |
| **Track** | Education: a set of tools for working with lessons and study material. |
| **Learner needs** | Summary, readable text, focus controls, and active-recall tools in one workspace. |
| **Real-world impact** | Supports a more structured review flow; actual time and learning benefits depend on the learner and material. |
| **Creativity & innovation** | Connects summaries with audio, flashcards, quizzes, a mind map, and a session checklist. |
| **Practical use** | Learners can start from pasted notes or supported documents. |

---

## 🚀 The Problem & Our Solution

### The Problem

Long readings and dense notes can be hard to work through. Some learners benefit from clearer reading support, fewer distractions, help staying organized, or more than one way to review new material. A summary can make a text shorter, but learners may still need help deciding what to review and how to check their understanding.

### The Solution: Klaro AI

Klaro turns study material into a **study workspace** with several ways to review the same lesson:

- **Read** a generated summary and searchable key terms.
- **Listen** to the summary with text-to-speech and follow-along text. Audio generation needs an ElevenLabs API key.
- **Practice** with flashcards and multiple-choice quizzes.
- **Visualize** related ideas with a mind map.
- **Focus** with a Pomodoro timer, reading ruler, dyslexia-friendly font option, and a suggested study checklist.

These tools are intended to support different study preferences. Klaro is a learning aid and does not measure or guarantee academic outcomes.

---

## ✨ Key Features

- **Study workspace**: Switch between Summary, Key Terms, Listen, Flashcards, Quiz, Mind Map, and Focus views.
- **Study material input**: Paste text or import PDF, TXT, and CSV files. Input is limited to 5,000 words.
- **Study history**: Return to recent sessions stored in the browser on the current device.
- **Accessibility and appearance controls**: Adjust font size, enable Atkinson Hyperlegible, use the reading ruler, and switch light/dark appearance. A separate palette control applies the logo-inspired black, blue, and purple colors.
- **Study chat**: Ask questions with the current session summary as context.

---

## 🖥️ Product Screenshots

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

---

## 🏗️ Technical Architecture

### ⚡ Study generation

The frontend sends study material to the Express API. The `/study-bundle` endpoint returns the main study session data: summary, key terms, tasks, flashcards, and a mind map. Summary generation uses Gemini when configured and can fall back to configured OpenRouter models. Some outputs have local fallback content when no provider succeeds; fallback content is for trying the app and may be simpler than provider-generated results.

### 🧪 App structure

- **Frontend**: React, TypeScript, and Vite.
- **API**: Express, with study, quiz, chat, audio, and content-extraction routes.
- **AI providers**: Google Gemini and OpenRouter.
- **Optional speech provider**: ElevenLabs.
- **Deployment**: A Dockerfile builds the frontend and serves it from the Express app. A Cloud Build configuration is included as a project-specific example.

---

## 🛠️ Local Setup

### Prerequisites

- **Node.js 20 or later**
- **npm**
- **Git**

### 1. Install dependencies

```bash
git clone https://github.com/AyoubHamrouni/klaro-ai.git
cd klaro-ai
npm install
npm install --prefix server
```

### 2. Configure the API

Create `server/.env`. At least one AI provider key is needed for provider-generated study content. Gemini is the default provider; OpenRouter is used as a fallback when configured. The ElevenLabs key is optional and only needed for speech generation.

```env
GEMINI_API_KEY=your_gemini_api_key
OPENROUTER_API_KEY=your_openrouter_api_key
ELEVENLABS_API_KEY=your_elevenlabs_api_key
PORT=3001
FRONTEND_ORIGIN=http://localhost:5173
```

Get provider keys from [Google AI Studio](https://aistudio.google.com/), [OpenRouter](https://openrouter.ai/), and [ElevenLabs](https://elevenlabs.io/). Keep real keys out of source control.

Create a project-root `.env` for the frontend API address:

```env
VITE_API_URL=http://localhost:3001
```

### 3. Start the app

```bash
npm run dev
```

This starts the Vite frontend and Express API together:

- **App**: <http://localhost:5173>
- **API health check**: <http://localhost:3001/health>

Keep the terminal open while using the app. Restart the dev servers after changing environment variables.

---

## 🚀 Deployment to GCP (Cloud Run)

The included Dockerfile builds the Vite frontend and packages it with the Express API for Cloud Run. Configure provider keys and other environment variables in the deployment environment; never commit real keys.

The repository also includes a `cloudbuild.yaml` example. Review its service name, Google Cloud project, region, and storage settings for your deployment before running it.

---

## 📊 API Endpoints

| Endpoint | Method | Description |
| :--- | :--- | :--- |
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

---

## 🤝 Contributing

See [CONTRIBUTING.md](CONTRIBUTING.md) for setup details and contributor guidelines.

1. Fork the repository.
2. Create a feature branch: `git checkout -b feature/your-feature`.
3. Commit your changes: `git commit -m "Describe your change"`.
4. Push your branch and open a pull request.

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).

---

## 🙏 Acknowledgments

- **Master Faster 3.0** for the hackathon and Education track.
- **Google AI Studio**, **OpenRouter**, and **ElevenLabs** for the services used by the app.
- The **React**, **TypeScript**, and open-source UI communities for the tools Klaro is built with.

**Built with ❤️ for learning.**
