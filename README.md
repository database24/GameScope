# GameScope: Video Game Market Intelligence

## 1. Project Overview

GameScope is a video game market intelligence platform that analyzes historical video game sales data. It provides interactive visualizations, game exploration, machine learning-based sales predictions, and a Retrieval-Augmented Generation (RAG) assistant.

The project combines data science, machine learning, natural language processing, and web development to help users explore video game market trends.

## 2. Project Objectives

- Analyze historical video game sales data.
- Identify popular genres, platforms, and publishers.
- Explore regional and yearly sales trends.
- Build a machine learning model to estimate global game sales.
- Develop a RAG-based assistant using a gaming knowledge base.
- Present insights through an interactive web dashboard.

## 3. Dataset

**Dataset:** Video Game Sales with Ratings

**Source:** https://www.kaggle.com/datasets/rush4ratio/video-game-sales-with-ratings

The dataset contains information about video games, including:

- Game name
- Platform
- Release year
- Genre
- Publisher
- Regional sales
- Global sales
- Critic scores
- User scores
- Developer
- Age rating

The cleaned dataset contains 16,717 records and 16 columns.

## 4. Data Cleaning and Preprocessing

The following preprocessing steps were performed using Pandas and NumPy:

- Removed records with missing game names or genres.
- Filled missing publisher, developer, and rating values with "Unknown".
- Filled missing release years using the median.
- Converted user scores into numeric values.
- Retained missing review scores where appropriate.

The cleaned dataset was exported to:

`data/processed/gamescope_cleaned.csv`

## 5. Exploratory Data Analysis (EDA)

Exploratory Data Analysis was performed using Matplotlib, Seaborn, Pandas, and NumPy.

Ten visualizations were created:

1. Game distribution by genre.
2. Global sales by genre.
3. Game distribution by platform.
4. Yearly global sales trends.
5. Regional sales comparison.
6. User score distribution.
7. Critic score distribution.
8. Publisher sales analysis.
9. Game rating distribution.
10. Correlation heatmap.

### Key Findings

- Action is the most common genre, with 3,370 games.
- Sports is the second most common genre, with 2,348 games.
- PS2 is the most common platform, with 2,161 games.
- Nintendo DS is the second most common platform, with 2,152 games.
- North America has the highest total regional sales.
- The maximum recorded global sales value is 82.53 million units.
- Average global sales are approximately 0.533 million units.

## 6. Machine Learning Model

A Random Forest Regressor was developed using Scikit-learn to estimate global video game sales.

### Input Features

- Platform
- Genre
- Year of Release
- Publisher
- Critic Score
- User Score

### Target Variable

`Global_Sales`

### Model Evaluation

The model was evaluated using a train-test split.

| Metric | Result |
|---|---:|
| MAE | 0.4676 |
| MSE | 3.7351 |
| RMSE | 1.9326 |
| R-squared | 0.0956 |

The model provides historical sales estimates. Its relatively low R-squared indicates that it has limited predictive performance, so predictions should be interpreted with caution.

The trained model is stored at:

`backend/models/gamescope_rf_model.joblib`

## 7. RAG-Based AI Assistant

GameScope includes a Retrieval-Augmented Generation (RAG) assistant that retrieves relevant information from a gaming knowledge base.

### Technologies Used

- LangChain
- FastEmbed
- BAAI/bge-small-en-v1.5 embeddings
- FAISS vector database
- Recursive Character Text Splitter

### RAG Workflow

1. Load the gaming knowledge base.
2. Split documents into smaller chunks.
3. Generate semantic embeddings.
4. Store embeddings in FAISS.
5. Retrieve relevant chunks for user questions.
6. Display retrieved information with source references.

The knowledge base is stored in:

`backend/knowledge_base/game_market_guide.txt`

The current assistant uses retrieval-based responses and displays relevant source information.

## 8. Technology Stack

### Data Science and Machine Learning
- Python
- Pandas
- NumPy
- Matplotlib
- Seaborn
- Scikit-learn
- Joblib

### AI and Retrieval
- LangChain
- FastEmbed
- FAISS

### Backend
- FastAPI
- Uvicorn

### Frontend
- React
- Vite
- Axios
- Recharts
- Lucide React

### Deployment and Version Control
- Docker
- Railway
- Git
- GitHub

## 9. Application Features

### Overview Dashboard
Displays key performance indicators, sales statistics, and interactive charts.

### Explore Games
Allows users to search and filter video games by genre and platform.

### ML Prediction
Estimates global sales using the trained Random Forest model.

### AI Assistant
Answers gaming market questions by retrieving relevant information from the knowledge base.

## 10. Live Application

**Frontend:** https://fulfilling-simplicity-production-82190ddc.up.railway.app/

**Backend:** https://nurturing-passion-production-d501186d.up.railway.app/

**API Documentation:** https://nurturing-passion-production-d501186d.up.railway.app/docs

## 11. Local Installation and Setup

### Prerequisites

- Python 3.11
- Node.js and npm
- Git

### Clone the Repository

```bash
git clone https://github.com/database24/GameScope.git
cd GameScope
```

### Backend Setup

Create and activate a virtual environment:

```bash
python -m venv .venv
```

On Windows PowerShell:

```powershell
.venv\Scripts\Activate.ps1
```

Install backend dependencies:

```bash
pip install -r backend/requirements.txt
```

Start the backend:

```bash
python -m uvicorn backend.main:app --reload
```

Backend runs at:

`http://127.0.0.1:8000`

API documentation:

`http://127.0.0.1:8000/docs`

### Frontend Setup

Open another terminal:

```bash
cd frontend
npm install
```

Create a `.env` file inside the frontend folder with:

```env
VITE_API_URL=http://127.0.0.1:8000
```

Start the frontend:

```bash
npm run dev
```

The frontend runs at:

`http://localhost:5173`

## 12. Docker

Build the backend Docker image from the project root:

```bash
docker build -t gamescope-backend .
```

Run the container:

```bash
docker run -d --name gamescope-api -p 8000:8000 gamescope-backend
```

## 13. Project Structure

```text
GameScope/
+-- backend/
¦   +-- models/
¦   ¦   +-- gamescope_rf_model.joblib
¦   +-- knowledge_base/
¦   ¦   +-- game_market_guide.txt
¦   +-- rag_engine.py
¦   +-- main.py
¦   +-- requirements.txt
+-- data/
¦   +-- processed/
¦       +-- gamescope_cleaned.csv
+-- frontend/
¦   +-- src/
¦   ¦   +-- App.jsx
¦   ¦   +-- ExploreGames.jsx
¦   ¦   +-- Prediction.jsx
¦   ¦   +-- Chatbot.jsx
¦   +-- package.json
+-- Dockerfile
+-- .dockerignore
+-- README.md
```

## 14. Team Members

- Team Member 1: Nabeela Choudhary (Roll No: MSDSF26M020)
- Team Member 2: Komal Raza (Roll No: MSDSF26A007)

## 15. Future Improvements

- Improve machine learning prediction accuracy.
- Develop more advanced conversational responses for the RAG assistant.
- Add more gaming market datasets.
- Include additional market analysis and visualizations.
- Improve application performance and user experience.

## 16. Conclusion

GameScope demonstrates how data science, machine learning, semantic information retrieval, and modern web technologies can be combined to build an interactive video game market intelligence platform.



## Project Screenshots

### 1. Main Dashboard
![GameScope Dashboard](dashboard.png)

### 2. Explore Games
![Explore Games](explore-games.png)

### 3. ML Prediction
![ML Prediction](prediction.png)

### 4. AI Assistant
![AI Assistant](ai-assistant.png)

