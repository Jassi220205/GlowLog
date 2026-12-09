
import { useEffect, useState } from "react";
import {
  Package,
  Heart,
  Clock,
  ShoppingBag,
  CheckCircle,
  RefreshCw,
  XCircle,
  Sparkles
} from "lucide-react";
import "./Insights.css";

const API_URL = "http://localhost:8000/api/products/insights/summary";

function Insights() {
  const [insights, setInsights] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  const fetchInsights = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Unable to load insights.");
      }

      const data = await response.json();
      setInsights(data);
    } catch (err) {
      setError(err.message || "Something went wrong.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInsights();
  }, []);

  if (loading) {
    return (
      <div className="insights-page">
        <p className="insights-message">Loading your insights...</p>
      </div>
    );
  }

  if (error) {
    return (
      <div className="insights-page">
        <p className="insights-error">{error}</p>
        <button onClick={fetchInsights} className="refresh-button">
          Try Again
        </button>
      </div>
    );
  }

  const statCards = [
    {
      label: "Total Products",
      value: insights.total_products,
      icon: Package,
      color: "pink"
    },
    {
      label: "Currently Using",
      value: insights.currently_using,
      icon: Sparkles,
      color: "purple"
    },
    {
      label: "Completed",
      value: insights.completed,
      icon: CheckCircle,
      color: "green"
    },
    {
      label: "Want to Try",
      value: insights.want_to_try,
      icon: ShoppingBag,
      color: "orange"
    },
    {
      label: "Favourites",
      value: insights.favourites,
      icon: Heart,
      color: "rose"
    },
    {
      label: "Average Usage",
      value: `${insights.average_usage_days} days`,
      icon: Clock,
      color: "blue"
    }
  ];

  const statusItems = [
    {
      label: "Want to Try",
      value: insights.want_to_try,
      color: "#d69aab"
    },
    {
      label: "Currently Using",
      value: insights.currently_using,
      color: "#a99acb"
    },
    {
      label: "Completed",
      value: insights.completed,
      color: "#8db9a1"
    }
  ];

  const decisionItems = [
    {
      label: "Repurchase",
      value: insights.repurchase,
      icon: RefreshCw
    },
    {
      label: "Quit",
      value: insights.quit,
      icon: XCircle
    },
    {
      label: "Undecided",
      value: insights.undecided,
      icon: Clock
    }
  ];

  const maxStatus = Math.max(
    ...statusItems.map((item) => item.value),
    1
  );

  const maxDecision = Math.max(
    ...decisionItems.map((item) => item.value),
    1
  );

  return (
    <div className="insights-page">

      <div className="insights-heading">
        <div>
          <h1>Insights</h1>
          <p>Understand your beauty routine through your product data.</p>
        </div>

        <button
          className="refresh-button"
          onClick={fetchInsights}
        >
          <RefreshCw size={16} />
          Refresh
        </button>
      </div>

      {/* SUMMARY CARDS */}
      <section className="insights-stats-grid">
        {statCards.map((stat) => {
          const Icon = stat.icon;

          return (
            <div className="insight-stat-card" key={stat.label}>
              <div className={`insight-icon ${stat.color}`}>
                <Icon size={21} />
              </div>

              <div>
                <p>{stat.label}</p>
                <h2>{stat.value}</h2>
              </div>
            </div>
          );
        })}
      </section>

      {/* PRODUCT STATUS */}
      <section className="insights-panels">

        <div className="insight-panel">
          <h2>Product Status</h2>
          <p className="panel-description">
            Distribution of products in your library.
          </p>

          {statusItems.map((item) => (
            <div className="chart-item" key={item.label}>
              <div className="chart-label-row">
                <span>{item.label}</span>
                <strong>{item.value}</strong>
              </div>

              <div className="chart-track">
                <div
                  className="chart-fill"
                  style={{
                    width: `${(item.value / maxStatus) * 100}%`,
                    backgroundColor: item.color
                  }}
                />
              </div>
            </div>
          ))}
        </div>

        {/* COMPLETION DECISIONS */}
        <div className="insight-panel">
          <h2>Completion Decisions</h2>
          <p className="panel-description">
            What you decided after using products.
          </p>

          {decisionItems.map((item) => {
            const Icon = item.icon;

            return (
              <div className="decision-item" key={item.label}>
                <div className="decision-label">
                  <Icon size={18} />
                  <span>{item.label}</span>
                </div>

                <div className="decision-value">
                  <div className="decision-track">
                    <div
                      className="decision-fill"
                      style={{
                        width: `${(item.value / maxDecision) * 100}%`
                      }}
                    />
                  </div>

                  <strong>{item.value}</strong>
                </div>
              </div>
            );
          })}
        </div>

      </section>

      <div className="insights-footer">
        <p>
          Your insights are calculated from the products and usage
          information saved in GlowLog.
        </p>
      </div>

    </div>
  );
}

export default Insights;
