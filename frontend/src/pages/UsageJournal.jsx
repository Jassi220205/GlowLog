
import { useEffect, useState } from "react";
import {
  BookOpen,
  CalendarDays,
  Clock,
  Save,
  LoaderCircle
} from "lucide-react";

import "./UsageJournal.css";

const API_URL = "http://localhost:8000/api/products/";

const emptyJournal = {
  start_date: "",
  starting_quantity: "",
  quantity_unit: "ml",
  completion_date: "",
  usage_status: "currently_using",
  completion_decision: "",
  usage_notes: ""
};

function calculateDuration(startDate, completionDate) {
  if (!startDate || !completionDate) return null;

  const start = new Date(`${startDate}T00:00:00`);
  const end = new Date(`${completionDate}T00:00:00`);

  const difference = Math.floor(
    (end - start) / (1000 * 60 * 60 * 24)
  );

  return difference >= 0 ? difference + 1 : null;
}

function UsageJournal() {
  const [products, setProducts] = useState([]);
  const [journals, setJournals] = useState({});
  const [loading, setLoading] = useState(true);
  const [savingId, setSavingId] = useState(null);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError("");

      const response = await fetch(API_URL);

      if (!response.ok) {
        throw new Error("Could not load products.");
      }

      const data = await response.json();

      setProducts(data);

      const journalData = {};

      data.forEach((product) => {
        journalData[product.id] = {
          start_date: product.start_date || "",
          starting_quantity: product.starting_quantity ?? "",
          quantity_unit: product.quantity_unit || "ml",
          completion_date: product.completion_date || "",
          usage_status: product.usage_status || "want_to_try",
          completion_decision: product.completion_decision || "",
          usage_notes: product.usage_notes || ""
        };
      });

      setJournals(journalData);
    } catch (err) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProducts();
  }, []);

  const handleChange = (productId, field, value) => {
    setJournals((previous) => ({
      ...previous,
      [productId]: {
        ...previous[productId],
        [field]: value
      }
    }));
  };

  const saveJournal = async (productId) => {
    const journal = journals[productId];

    if (!journal.start_date) {
      setError("Please enter the product start date.");
      return;
    }

    if (
      journal.starting_quantity !== "" &&
      Number(journal.starting_quantity) <= 0
    ) {
      setError("Starting quantity must be greater than zero.");
      return;
    }

    if (
      journal.completion_date &&
      journal.completion_date < journal.start_date
    ) {
      setError("Completion date cannot be before the start date.");
      return;
    }

    if (
      journal.usage_status === "completed" &&
      !journal.completion_date
    ) {
      setError("Enter a completion date for a completed product.");
      return;
    }

    if (
      journal.usage_status === "completed" &&
      !journal.completion_decision
    ) {
      setError("Please select your repurchase decision.");
      return;
    }

    try {
      setSavingId(productId);
      setError("");
      setMessage("");

      const payload = {
        ...journal,
        starting_quantity:
          journal.starting_quantity === ""
            ? null
            : Number(journal.starting_quantity),
        completion_date:
          journal.usage_status === "completed"
            ? journal.completion_date
            : null,
        completion_decision:
          journal.usage_status === "completed"
            ? journal.completion_decision
            : null
      };

      const response = await fetch(`${API_URL}${productId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      const result = await response.json();

      if (!response.ok) {
        throw new Error(
          result.detail || "Could not save the usage journal."
        );
      }

      setMessage(`Journal saved for ${result.product_name}.`);
      await fetchProducts();
    } catch (err) {
      setError(err.message);
    } finally {
      setSavingId(null);
    }
  };

  const journalProducts = products.filter(
    (product) =>
      product.start_date ||
      product.usage_status === "currently_using" ||
      product.usage_status === "completed"
  );

  if (loading) {
    return (
      <div className="journal-loading">
        <LoaderCircle className="spin-icon" />
        <p>Loading your usage journal...</p>
      </div>
    );
  }

  return (
    <div className="journal-page">
      <div className="journal-heading">
        <div>
          <span className="journal-eyebrow">PRODUCT TRACKING</span>
          <h1>Usage Journal</h1>
          <p>
            Record when you start a product, track your experience,
            and decide whether it deserves a repurchase.
          </p>
        </div>

        <div className="journal-heading-icon">
          <BookOpen size={28} />
        </div>
      </div>

      {error && <div className="journal-error">{error}</div>}
      {message && <div className="journal-success">{message}</div>}

      {journalProducts.length === 0 ? (
        <div className="journal-empty">
          <CalendarDays size={38} />
          <h2>No usage records yet</h2>
          <p>
            Add a product in Product Analyzer, then start tracking
            it here.
          </p>
        </div>
      ) : (
        <div className="journal-list">
          {journalProducts.map((product) => {
            const journal = journals[product.id] || emptyJournal;

            const duration = calculateDuration(
              journal.start_date,
              journal.completion_date
            );

            return (
              <section className="journal-card" key={product.id}>
                <div className="journal-card-header">
                  <div>
                    <h2>{product.product_name}</h2>
                    <p>
                      {product.brand || "Unknown brand"}
                      {product.category
                        ? ` · ${product.category}`
                        : ""}
                    </p>
                  </div>

                  <span
                    className={`journal-status ${journal.usage_status}`}
                  >
                    {journal.usage_status.replaceAll("_", " ")}
                  </span>
                </div>

                <div className="journal-fields">
                  <div className="journal-field">
                    <label>Start date *</label>
                    <input
                      type="date"
                      value={journal.start_date}
                      onChange={(event) =>
                        handleChange(
                          product.id,
                          "start_date",
                          event.target.value
                        )
                      }
                    />
                  </div>

                  <div className="journal-field">
                    <label>Starting quantity</label>
                    <div className="quantity-input">
                      <input
                        type="number"
                        min="0.01"
                        step="any"
                        placeholder="e.g. 30"
                        value={journal.starting_quantity}
                        onChange={(event) =>
                          handleChange(
                            product.id,
                            "starting_quantity",
                            event.target.value
                          )
                        }
                      />

                      <select
                        value={journal.quantity_unit}
                        onChange={(event) =>
                          handleChange(
                            product.id,
                            "quantity_unit",
                            event.target.value
                          )
                        }
                      >
                        <option value="ml">ml</option>
                        <option value="g">g</option>
                        <option value="pieces">pieces</option>
                        <option value="oz">oz</option>
                      </select>
                    </div>
                  </div>

                  <div className="journal-field">
                    <label>Usage status</label>
                    <select
                      value={journal.usage_status}
                      onChange={(event) =>
                        handleChange(
                          product.id,
                          "usage_status",
                          event.target.value
                        )
                      }
                    >
                      <option value="want_to_try">Want to try</option>
                      <option value="currently_using">
                        Currently using
                      </option>
                      <option value="completed">Completed</option>
                    </select>
                  </div>

                  {journal.usage_status === "completed" && (
                    <>
                      <div className="journal-field">
                        <label>Completion date *</label>
                        <input
                          type="date"
                          value={journal.completion_date}
                          onChange={(event) =>
                            handleChange(
                              product.id,
                              "completion_date",
                              event.target.value
                            )
                          }
                        />
                      </div>

                      <div className="journal-field">
                        <label>Repurchase decision *</label>
                        <select
                          value={journal.completion_decision}
                          onChange={(event) =>
                            handleChange(
                              product.id,
                              "completion_decision",
                              event.target.value
                            )
                          }
                        >
                          <option value="">Choose a decision</option>
                          <option value="repurchase">Repurchase</option>
                          <option value="quit">Would not repurchase</option>
                          <option value="undecided">Undecided</option>
                        </select>
                      </div>
                    </>
                  )}
                </div>

                {duration !== null && (
                  <div className="journal-duration">
                    <Clock size={17} />
                    <span>
                      Product usage duration: <strong>{duration} days</strong>
                    </span>
                  </div>
                )}

                <div className="journal-field journal-notes">
                  <label>Your experience and notes</label>
                  <textarea
                    rows="4"
                    placeholder="How did the product perform? Did you like its texture, fragrance, or results?"
                    value={journal.usage_notes}
                    onChange={(event) =>
                      handleChange(
                        product.id,
                        "usage_notes",
                        event.target.value
                      )
                    }
                  />
                </div>

                <button
                  className="journal-save-button"
                  onClick={() => saveJournal(product.id)}
                  disabled={savingId === product.id}
                >
                  <Save size={17} />
                  {savingId === product.id
                    ? "Saving..."
                    : "Save Journal"}
                </button>
              </section>
            );
          })}
        </div>
      )}
    </div>
  );
}

export default UsageJournal;
