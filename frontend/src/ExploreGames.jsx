
import { useEffect, useState } from "react";
import axios from "axios";
import { Search, Filter, Gamepad2, LoaderCircle } from "lucide-react";
const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";

function ExploreGames() {
  const [games, setGames] = useState([]);
  const [genres, setGenres] = useState([]);
  const [platforms, setPlatforms] = useState([]);

  const [search, setSearch] = useState("");
  const [genre, setGenre] = useState("");
  const [platform, setPlatform] = useState("");

  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadFilters() {
      try {
        const [genreResponse, platformResponse] = await Promise.all([
          axios.get(`${API_URL}/api/genres`),
          axios.get(`${API_URL}/api/platforms`),
        ]);

        setGenres(genreResponse.data);
        setPlatforms(platformResponse.data);
      } catch (err) {
        setError("Could not load game filters.");
      }
    }

    loadFilters();
  }, []);

  useEffect(() => {
    async function loadGames() {
      setLoading(true);
      setError("");

      try {
        const response = await axios.get(`${API_URL}/api/games`, {
          params: {
            search,
            genre,
            platform,
            limit: 100,
          },
        });

        setGames(response.data);
      } catch (err) {
        setError("Could not load games. Check your backend connection.");
      } finally {
        setLoading(false);
      }
    }

    const delay = setTimeout(loadGames, 300);

    return () => clearTimeout(delay);
  }, [search, genre, platform]);

  function clearFilters() {
    setSearch("");
    setGenre("");
    setPlatform("");
  }

  return (
    <div className="explore-page">
      <div className="explore-heading">
        <div>
          <p className="eyebrow">GAME DATABASE</p>
          <h1>Explore Games</h1>
          <p className="subtitle">
            Search and explore video games by name, genre, and platform.
          </p>
        </div>

        <div className="explore-count">
          <Gamepad2 size={22} />
          <span>{games.length} results</span>
        </div>
      </div>

      <section className="panel explore-filters">
        <div className="filter-title">
          <Filter size={19} />
          <h2>Search and Filters</h2>
        </div>

        <div className="filter-grid">
          <div className="filter-field search-field">
            <label>Search game name</label>
            <div className="search-input-wrapper">
              <Search size={18} />
              <input
                type="text"
                placeholder="Example: Grand Theft Auto..."
                value={search}
                onChange={(e) => setSearch(e.target.value)}
              />
            </div>
          </div>

          <div className="filter-field">
            <label>Genre</label>
            <select
              value={genre}
              onChange={(e) => setGenre(e.target.value)}
            >
              <option value="">All Genres</option>
              {genres.map((item) => (
                <option key={item.Genre} value={item.Genre}>
                  {item.Genre}
                </option>
              ))}
            </select>
          </div>

          <div className="filter-field">
            <label>Platform</label>
            <select
              value={platform}
              onChange={(e) => setPlatform(e.target.value)}
            >
              <option value="">All Platforms</option>
              {platforms.map((item) => (
                <option key={item.Platform} value={item.Platform}>
                  {item.Platform}
                </option>
              ))}
            </select>
          </div>

          <button className="clear-filters" onClick={clearFilters}>
            Clear Filters
          </button>
        </div>
      </section>

      <section className="panel games-panel">
        <div className="panel-heading">
          <div>
            <h2>Video Game Database</h2>
            <p>Game information and worldwide sales figures</p>
          </div>
        </div>

        {loading ? (
          <div className="games-message">
            <LoaderCircle className="spin" size={28} />
            <p>Loading games...</p>
          </div>
        ) : error ? (
          <div className="games-message error-message">
            <p>{error}</p>
          </div>
        ) : games.length === 0 ? (
          <div className="games-message">
            <p>No games found. Try changing your search or filters.</p>
          </div>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>Game Name</th>
                  <th>Platform</th>
                  <th>Year</th>
                  <th>Genre</th>
                  <th>Publisher</th>
                  <th>Global Sales</th>
                  <th>Critic Score</th>
                </tr>
              </thead>

              <tbody>
                {games.map((game, index) => (
                  <tr key={`${game.Name}-${game.Platform}-${index}`}>
                    <td>{game.Name || "Unknown"}</td>
                    <td>{game.Platform || "Unknown"}</td>
                    <td>
                      {game.Year_of_Release
                        ? Number(game.Year_of_Release).toFixed(0)
                        : "N/A"}
                    </td>
                    <td>{game.Genre || "Unknown"}</td>
                    <td>{game.Publisher || "Unknown"}</td>
                    <td>
                      {game.Global_Sales !== ""
                        ? `${game.Global_Sales}M`
                        : "N/A"}
                    </td>
                    <td>
                      {game.Critic_Score !== ""
                        ? game.Critic_Score
                        : "N/A"}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}

export default ExploreGames;
