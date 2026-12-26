
import { useEffect, useState } from "react";
import axios from "axios";
import {
  BrainCircuit,
  TrendingUp,
  LoaderCircle,
  AlertCircle,
  RotateCcw,
} from "lucide-react";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

function Prediction() {
  const [genres, setGenres] = useState([]);
  const [platforms, setPlatforms] = useState([]);
  const [publishers, setPublishers] = useState([]);

  const [formData, setFormData] = useState({
    Platform: "PS4",
    Genre: "Action",
    Year_of_Release: 2015,
    Publisher: "Electronic Arts",
    Critic_Score: 75,
    User_Score: 7.5,
  });

  const [prediction, setPrediction] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadOptions() {
      try {
        const [genreResponse, platformResponse, publisherResponse] =
          await Promise.all([
            axios.get(`${API_URL}/api/genres`),
            axios.get(`${API_URL}/api/platforms`),
            axios.get(`${API_URL}/api/publishers`),
          ]);

        setGenres(genreResponse.data);
        setPlatforms(platformResponse.data);
        setPublishers(publisherResponse.data);
      } catch (err) {
        console.error("Filter loading error:", err);
        setError("Could not load game options. Check your backend.");
      }
    }

    loadOptions();
  }, []);

  function handleChange(event) {
    const { name, value } = event.target;

    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));

    setPrediction(null);
  }

  async function handleSubmit(event) {
    event.preventDefault();

    setLoading(true);
    setError("");
    setPrediction(null);

    try {
      const payload = {
        ...formData,
        Year_of_Release: Number(formData.Year_of_Release),
        Critic_Score: Number(formData.Critic_Score),
        User_Score: Number(formData.User_Score),
      };

      const response = await axios.post(
        `${API_URL}/api/predict`,
        payload
      );

      setPrediction(response.data.predicted_global_sales);
    } catch (err) {
      console.error("Prediction error:", err);

      setError(
        err.response?.data?.detail ||
          "Prediction failed. Please check your backend connection and inputs."
      );
    } finally {
      setLoading(false);
    }
  }

  function resetForm() {
    setFormData({
      Platform: "PS4",
      Genre: "Action",
      Year_of_Release: 2015,
      Publisher: "Electronic Arts",
      Critic_Score: 75,
      User_Score: 7.5,
    });

    setPrediction(null);
    setError("");
  }

  return (
    <div className="prediction-page">
      <div className="prediction-heading">
        <div>
          <p className="eyebrow">MACHINE LEARNING</p>
          <h1>Game Sales Prediction</h1>
          <p className="subtitle">
            Estimate worldwide video game sales using our trained
            Random Forest model.
          </p>
        </div>

        <div className="prediction-icon">
          <BrainCircuit size={30} />
        </div>
      </div>

      <div className="prediction-layout">
        <section className="panel prediction-form-panel">
          <div className="panel-heading">
            <div>
              <h2>Enter Game Details</h2>
              <p>Provide the information for your game.</p>
            </div>
          </div>

          <form onSubmit={handleSubmit}>
            <div className="prediction-fields">
              <div className="filter-field">
                <label>Platform</label>
                <select
                  name="Platform"
                  value={formData.Platform}
                  onChange={handleChange}
                  required
                >
                  {platforms.map((item) => (
                    <option
                      key={item.Platform}
                      value={item.Platform}
                    >
                      {item.Platform}
                    </option>
                  ))}
                </select>
              </div>

              <div className="filter-field">
                <label>Genre</label>
                <select
                  name="Genre"
                  value={formData.Genre}
                  onChange={handleChange}
                  required
                >
                  {genres.map((item) => (
                    <option key={item.Genre} value={item.Genre}>
                      {item.Genre}
                    </option>
                  ))}
                </select>
              </div>

              <div className="filter-field">
                <label>Release Year</label>
                <input
                  type="number"
                  name="Year_of_Release"
                  min="1980"
                  max="2035"
                  value={formData.Year_of_Release}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="filter-field">
                <label>Publisher</label>
                <select
                  name="Publisher"
                  value={formData.Publisher}
                  onChange={handleChange}
                  required
                >
                  {publishers.map((item) => (
                    <option
                      key={item.Publisher}
                      value={item.Publisher}
                    >
                      {item.Publisher}
                    </option>
                  ))}
                </select>
              </div>

              <div className="filter-field">
                <label>Critic Score (0–100)</label>
                <input
                  type="number"
                  name="Critic_Score"
                  min="0"
                  max="100"
                  step="1"
                  value={formData.Critic_Score}
                  onChange={handleChange}
                  required
                />
              </div>

              <div className="filter-field">
                <label>User Score (0–10)</label>
                <input
                  type="number"
                  name="User_Score"
                  min="0"
                  max="10"
                  step="0.1"
                  value={formData.User_Score}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="prediction-actions">
              <button
                type="submit"
                className="predict-button"
                disabled={loading}
              >
                {loading ? (
                  <>
                    <LoaderCircle className="spin" size={18} />
                    Predicting...
                  </>
                ) : (
                  <>
                    <BrainCircuit size={18} />
                    Predict Global Sales
                  </>
                )}
              </button>

              <button
                type="button"
                className="reset-button"
                onClick={resetForm}
              >
                <RotateCcw size={17} />
                Reset
              </button>
            </div>
          </form>

          {error && (
            <div className="prediction-error">
              <AlertCircle size={19} />
              <span>{error}</span>
            </div>
          )}
        </section>

        <section className="panel prediction-result-panel">
          <div className="panel-heading">
            <div>
              <h2>Prediction Result</h2>
              <p>Estimated worldwide sales</p>
            </div>
          </div>

          {prediction !== null ? (
            <div className="prediction-result">
              <div className="result-icon">
                <TrendingUp size={32} />
              </div>

              <p className="result-label">Predicted Global Sales</p>

              <h2>{Number(prediction).toFixed(3)}</h2>

              <p className="result-unit">Million units</p>

              <div className="result-note">
                Prediction generated by the trained Random Forest model.
              </div>
            </div>
          ) : (
            <div className="prediction-placeholder">
              <BrainCircuit size={48} />
              <h3>Ready to Predict</h3>
              <p>
                Enter the game details and click the prediction
                button to see the estimated global sales.
              </p>
            </div>
          )}
        </section>
      </div>

      <div className="prediction-disclaimer">
        <AlertCircle size={17} />
        <p>
          This is a machine learning estimate based on historical
          video game data. Actual sales may differ. Model performance
          is limited, so predictions should not be treated as exact
          sales forecasts.
        </p>
      </div>
    </div>
  );
}

export default Prediction;
