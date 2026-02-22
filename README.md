# CarePlanner Project Setup and Installation Guide

### Prerequisites

1. **Node.js** : Install Node.js (>=v14.16+) (NPM comes along with Node.js installation).
2. **Vite** : CarePlanner app uses Vite for frontend tooling system.

### Installation Steps

1. Open your terminal and navigate to the project (client) root.
2. Run the following command to install dependencies: `npm install`
3. Install Husky commit hooks with the following command: `npm run husky:prepare`
4. Install the recommended VSCode extension for this project, Prettier, here are the steps to install prettier in VSCode:
   - Open Visual Studio Code.
   - Go to the Extensions view by clicking on the Extensions icon in the Activity Bar on the side of the window.
   - In the search bar, type Prettier - Code formatter.
   - Click on the Prettier - Code formatter extension in the search results and then click the Install button.
   - Once you have Prettier installed, Current configuration ensures that prettier formatter runs on every file save.

### Commit Guidelines for Welina App:

- Before every commit eslint will automatically run, we need to ensure that we do not push code before fixing linting errors.
- Include the type of commit such as
  - **feat**: if you have created a new feature.
  - **fix**: if you have created a new fix.
  - **docs**: if you have written documentation.
  - **style**: if you have created commit which only has styling related fixes.
  - **refactor**: if you have refactored existing feature set.
  - **test**: if you have written a new test case.
- Description of commit must contain ticket number such as CAP-{ticket_number} in it.

### Here are the example commit messages for reference:

- feat(module-implementation): CAP-123 description of new feature
- fix(module-name): CAP-123 Description of fix

### Development Mode

- To start the development server, run: `npm run dev`
- Then, open your browser and navigate to: http://localhost:5173

### Production Build

- To create a production build, run: `npm run build`
- This will generate the production-ready files in the /dist directory.
- You can then upload this dist folder to your server.
