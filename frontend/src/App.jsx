
import { useEffect, useState } from "react";
import axios from "axios";

import ExploreGames from "./ExploreGames";
import Prediction from "./Prediction";
import Chatbot from "./Chatbot";

import {
  Gamepad2,
  TrendingUp,
  Library,
  Monitor,
  Trophy,
  AlertCircle,
  LoaderCircle,
  BarChart3,
  PieChart as PieIcon,
  BrainCircuit,
} from "lucide-react";

import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  LineChart,
  Line,
  PieChart,
  Pie,
  Cell,
} from "recharts";

import "./App.css";

const API_URL = import.meta.env.VITE_API_URL || "http://127.0.0.1:8000";
const COLORS = [
  "#60a5fa",
  "#34d399",
  "#fbbf24",
  "#f87171",
  "#a78bfa",
  "#22d3ee",
  "#fb923c",
  "#e879f9",
  "#94a3b8",
  "#4ade80",
  "#818cf8",
  "#f472b6",
];

function App() {
  const [overview, setOverview] = useState(null);
  const [genres, setGenres] = useState([]);
  const [platforms, setPlatforms] = useState([]);
  const [publishers, setPublishers] = useState([]);
  const [yearlySales, setYearlySales] = useState([]);
  const [regionalSales, setRegionalSales] = useState([]);

  const [activePage, setActivePage] = useState("overview");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    async function loadDashboard() {
      try {
        const [
          overviewResponse,
          genresResponse,
          platformsResponse,
          publishersResponse,
          yearlyResponse,
          regionalResponse,
        ] = await Promise.all([
          axios.get(`${API_URL}/api/overview`),
          axios.get(`${API_URL}/api/genres`),
          axios.get(`${API_URL}/api/platforms`),
          axios.get(`${API_URL}/api/publishers`),
          axios.get(`${API_URL}/api/yearly-sales`),
          axios.get(`${API_URL}/api/regional-sales`),
        ]);

        setOverview(overviewResponse.data);
        setGenres(genresResponse.data);
        setPlatforms(platformsResponse.data);
        setPublishers(publishersResponse.data);
        setYearlySales(yearlyResponse.data);
        setRegionalSales(regionalResponse.data);
      } catch (err) {
        console.error("Dashboard loading error:", err);

        setError(
          "Could not connect to the backend. Make sure FastAPI is running."
        );
      } finally {
        setLoading(false);
      }
    }

    loadDashboard();
  }, []);

  if (loading) {
    return (
      <div className="loading-screen">
        <LoaderCircle className="spin" size={35} />
        <p>Loading GameScope dashboard...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="error-screen">
        <AlertCircle size={35} />
        <h2>Backend Connection Error</h2>
        <p>{error}</p>
      </div>
    );
  }

  const topGenres = genres.slice(0, 8);
  const topPlatforms = platforms.slice(0, 8);

  return (
    <div className="app-container">

      {/* SIDEBAR */}
      <aside className="sidebar">

        <div className="brand">
          <Gamepad2 size={30} />
          <span>GameScope</span>
        </div>

        <p className="menu-heading">MAIN MENU</p>

        {/* OVERVIEW */}
        <div
          className={`menu-item ${
            activePage === "overview" ? "active" : ""
          }`}
          onClick={() => setActivePage("overview")}
        >
          <Library size={19} />
          <span>Overview</span>
        </div>

        {/* EXPLORE GAMES */}
        <div
          className={`menu-item ${
            activePage === "explore" ? "active" : ""
          }`}
          onClick={() => setActivePage("explore")}
        >
          <Gamepad2 size={19} />
          <span>Explore Games</span>
        </div>

        {/* ML PREDICTION */}
        <div
          className={`menu-item ${
            activePage === "prediction" ? "active" : ""
          }`}
          onClick={() => setActivePage("prediction")}
        >
          <BrainCircuit size={19} />
          <span>ML Prediction</span>
        </div>

        {/* AI ASSISTANT */}
        <div
          className={`menu-item ${
            activePage === "chatbot" ? "active" : ""
          }`}
          onClick={() => setActivePage("chatbot")}
        >
          <BrainCircuit size={19} />
          <span>AI Assistant</span>
        </div>

        <div className="sidebar-footer">
          <Gamepad2 size={18} />
          <span>Video Game Intelligence</span>
        </div>

      </aside>

      {/* MAIN CONTENT */}
      <main className="main-content">

        {/* TOP HEADER */}
        <header className="topbar">

          <div>
            <p className="eyebrow">MARKET INTELLIGENCE</p>

            <h1>
              {activePage === "overview"
                ? "Dashboard Overview"
                : activePage === "explore"
                ? "Explore Games"
                : activePage === "prediction"
                ? "ML Sales Prediction"
                : "GameScope AI Assistant"}
            </h1>

            <p className="subtitle">
              {activePage === "overview"
                ? "Explore video game sales and market performance."
                : activePage === "explore"
                ? "Search and explore games in the GameScope database."
                : activePage === "prediction"
                ? "Predict worldwide game sales using machine learning."
                : "Ask questions and discover insights from the video game market."}
            </p>
          </div>

          <div className="live-status">
            <span className="status-dot"></span>
            Backend Connected
          </div>

        </header>

        {/* PAGE NAVIGATION */}

        {activePage === "chatbot" ? (

          <Chatbot />

        ) : activePage === "explore" ? (

          <ExploreGames />

        ) : activePage === "prediction" ? (

          <Prediction />

        ) : (

          <>

            {/* KPI CARDS */}
            <section className="stats-grid">

              <StatCard
                title="Total Games"
                value={overview.total_games.toLocaleString()}
                icon={<Gamepad2 />}
                description="Games in dataset"
              />

              <StatCard
                title="Global Sales"
                value={`${overview.total_global_sales.toLocaleString()}M`}
                icon={<TrendingUp />}
                description="Million units sold"
              />

              <StatCard
                title="Average Sales"
                value={`${overview.average_global_sales}M`}
                icon={<Trophy />}
                description="Per game"
              />

              <StatCard
                title="Platforms"
                value={overview.total_platforms}
                icon={<Monitor />}
                description="Gaming platforms"
              />

            </section>

            {/* CHARTS ROW 1 */}
            <section className="charts-grid">

              {/* YEARLY SALES */}
              <div className="panel chart-panel">

                <div className="panel-heading">
                  <div>
                    <h2>
                      <TrendingUp size={18} />
                      Yearly Sales Trend
                    </h2>

                    <p>Global video game sales by release year</p>
                  </div>
                </div>

                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={yearlySales}>

                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#29354c"
                    />

                    <XAxis
                      dataKey="Year_of_Release"
                      stroke="#8290a7"
                      tick={{ fontSize: 11 }}
                    />

                    <YAxis
                      stroke="#8290a7"
                      tick={{ fontSize: 11 }}
                    />

                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#151e31",
                        border: "1px solid #29354c",
                        borderRadius: "8px",
                        color: "#fff",
                      }}
                      formatter={(value) => [
                        `${Number(value).toFixed(2)} million`,
                        "Global Sales",
                      ]}
                    />

                    <Line
                      type="monotone"
                      dataKey="total_global_sales"
                      name="Global Sales"
                      stroke="#60a5fa"
                      strokeWidth={3}
                      dot={false}
                      activeDot={{ r: 6 }}
                    />

                  </LineChart>
                </ResponsiveContainer>

              </div>

              {/* GENRE SALES */}
              <div className="panel chart-panel">

                <div className="panel-heading">
                  <div>
                    <h2>
                      <BarChart3 size={18} />
                      Genre Sales
                    </h2>

                    <p>Top genres by global sales</p>
                  </div>
                </div>

                <ResponsiveContainer width="100%" height={300}>
                  <BarChart
                    data={topGenres}
                    layout="vertical"
                    margin={{ left: 15, right: 15 }}
                  >

                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#29354c"
                    />

                    <XAxis
                      type="number"
                      stroke="#8290a7"
                      tick={{ fontSize: 10 }}
                    />

                    <YAxis
                      type="category"
                      dataKey="Genre"
                      width={95}
                      stroke="#8290a7"
                      tick={{ fontSize: 10 }}
                    />

                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#151e31",
                        border: "1px solid #29354c",
                        borderRadius: "8px",
                      }}
                    />

                    <Bar
                      dataKey="total_global_sales"
                      name="Sales (million)"
                      fill="#34d399"
                      radius={[0, 5, 5, 0]}
                    />

                  </BarChart>
                </ResponsiveContainer>

              </div>

            </section>

            {/* CHARTS ROW 2 */}
            <section className="charts-grid">

              {/* REGIONAL SALES */}
              <div className="panel chart-panel">

                <div className="panel-heading">
                  <div>
                    <h2>
                      <PieIcon size={18} />
                      Regional Sales
                    </h2>

                    <p>Global sales distribution by region</p>
                  </div>
                </div>

                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>

                    <Pie
                      data={regionalSales}
                      dataKey="total_sales"
                      nameKey="region"
                      cx="50%"
                      cy="50%"
                      outerRadius={100}
                      innerRadius={55}
                      paddingAngle={3}
                      label={({ name, percent }) =>
                        `${name} ${(percent * 100).toFixed(1)}%`
                      }
                    >

                      {regionalSales.map((entry, index) => (
                        <Cell
                          key={entry.region}
                          fill={COLORS[index % COLORS.length]}
                        />
                      ))}

                    </Pie>

                    <Tooltip
                      formatter={(value) =>
                        `${Number(value).toFixed(2)} million`
                      }
                      contentStyle={{
                        backgroundColor: "#151e31",
                        border: "1px solid #29354c",
                        borderRadius: "8px",
                      }}
                    />

                    <Legend
                      wrapperStyle={{ fontSize: "12px" }}
                    />

                  </PieChart>
                </ResponsiveContainer>

              </div>

              {/* PLATFORM SALES */}
              <div className="panel chart-panel">

                <div className="panel-heading">
                  <div>
                    <h2>
                      <Monitor size={18} />
                      Platform Sales
                    </h2>

                    <p>Top platforms by global sales</p>
                  </div>
                </div>

                <ResponsiveContainer width="100%" height={300}>
                  <BarChart data={topPlatforms}>

                    <CartesianGrid
                      strokeDasharray="3 3"
                      stroke="#29354c"
                    />

                    <XAxis
                      dataKey="Platform"
                      stroke="#8290a7"
                      tick={{ fontSize: 11 }}
                    />

                    <YAxis
                      stroke="#8290a7"
                      tick={{ fontSize: 11 }}
                    />

                    <Tooltip
                      contentStyle={{
                        backgroundColor: "#151e31",
                        border: "1px solid #29354c",
                        borderRadius: "8px",
                      }}
                    />

                    <Bar
                      dataKey="total_global_sales"
                      name="Sales (million)"
                      fill="#a78bfa"
                      radius={[5, 5, 0, 0]}
                    />

                  </BarChart>
                </ResponsiveContainer>

              </div>

            </section>

            {/* GENRE PERFORMANCE TABLE */}
            <section className="panel">

              <div className="panel-heading">
                <div>
                  <h2>Genre Performance</h2>
                  <p>Games and global sales by genre</p>
                </div>
              </div>

              <div className="table-wrapper">

                <table>
                  <thead>
                    <tr>
                      <th>Genre</th>
                      <th>Games</th>
                      <th>Total Sales</th>
                      <th>Average</th>
                    </tr>
                  </thead>

                  <tbody>
                    {genres.map((genre) => (
                      <tr key={genre.Genre}>
                        <td>{genre.Genre}</td>

                        <td>
                          {genre.total_games.toLocaleString()}
                        </td>

                        <td>
                          {genre.total_global_sales.toLocaleString()}M
                        </td>

                        <td>
                          {genre.average_global_sales}M
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

              </div>

            </section>

            {/* PUBLISHER TABLE */}
            <section className="panel publishers-panel">

              <div className="panel-heading">
                <div>
                  <h2>Top Game Publishers</h2>
                  <p>Leading publishers by global sales</p>
                </div>
              </div>

              <div className="table-wrapper">

                <table>
                  <thead>
                    <tr>
                      <th>Publisher</th>
                      <th>Games</th>
                      <th>Total Sales</th>
                      <th>Average Sales</th>
                    </tr>
                  </thead>

                  <tbody>
                    {publishers.map((publisher) => (
                      <tr key={publisher.Publisher}>
                        <td>{publisher.Publisher}</td>

                        <td>
                          {publisher.total_games.toLocaleString()}
                        </td>

                        <td>
                          {publisher.total_global_sales.toLocaleString()}M
                        </td>

                        <td>
                          {publisher.average_global_sales}M
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>

              </div>

            </section>

            {/* FOOTER */}
            <footer className="footer">
              GameScope · Video Game Market Intelligence
            </footer>

          </>

        )}

      </main>
    </div>
  );
}

function StatCard({ title, value, icon, description }) {
  return (
    <div className="stat-card">

      <div className="stat-top">
        <span>{title}</span>

        <div className="stat-icon">
          {icon}
        </div>
      </div>

      <h2>{value}</h2>

      <p>{description}</p>

    </div>
  );
}

export default App;
