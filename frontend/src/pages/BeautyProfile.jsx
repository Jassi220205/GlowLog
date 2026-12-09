
import { useState, useEffect } from "react";

import {
  UserRound,
  Heart,
  Flower2,
  ShieldCheck,
  Tag,
  Wallet,
  Save,
  Check,
  Sparkles,
} from "lucide-react";

// Available skin types
const skinTypes = [
  "Oily",
  "Dry",
  "Combination",
  "Normal",
  "Sensitive",
];

// Available skin concerns
const skinConcerns = [
  "Acne",
  "Dark spots",
  "Pigmentation",
  "Uneven skin tone",
  "Dryness",
  "Texture",
  "Fine lines",
  "Redness",
  "Dark circles",
  "Large pores",
];

// Available fragrance preferences
const fragranceNotes = [
  "Floral",
  "Fresh",
  "Citrus",
  "Woody",
  "Vanilla",
  "Musky",
  "Aquatic",
  "Fruity",
  "Powdery",
  "Gourmand",
  "Amber",
  "Spicy",
];

// Available monthly budgets
const budgetOptions = [
  { label: "Below ₹1,000", value: "below-1000" },
  { label: "₹1,000 – ₹2,500", value: "1000-2500" },
  { label: "₹2,500 – ₹5,000", value: "2500-5000" },
  { label: "Above ₹5,000", value: "above-5000" },
];

// Default profile
const initialProfile = {
  skinType: "Combination",
  concerns: ["Acne", "Dark spots"],
  fragrances: ["Vanilla", "Floral"],
  avoidIngredients: "",
  favouriteBrands: "",
  monthlyBudget: "1000-2500",
};

function BeautyProfile() {

  // Profile information
  const [profile, setProfile] = useState(initialProfile);

  // Save status
  const [saved, setSaved] = useState(false);
  const [hasSavedProfile, setHasSavedProfile] = useState(false);

  // API status
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [saving, setSaving] = useState(false);
  const [apiError, setApiError] = useState("");

  // =====================================
  // LOAD PROFILE FROM BACKEND
  // =====================================

  useEffect(() => {

    let cancelled = false;

    const loadProfile = async () => {

      try {

        setLoadingProfile(true);
        setApiError("");

        const response = await fetch(
          "http://localhost:8000/api/profile/"
        );

        if (!response.ok) {
          throw new Error("Unable to retrieve profile.");
        }

        const data = await response.json();

        if (data && !cancelled) {

          setProfile({
            skinType: data.skin_type,
            concerns: data.concerns || [],
            fragrances: data.fragrances || [],
            avoidIngredients: data.avoid_ingredients || "",
            favouriteBrands: data.favourite_brands || "",
            monthlyBudget: data.monthly_budget || "flexible",
          });

          setHasSavedProfile(true);
          setSaved(true);
        }

      } catch (error) {

        if (!cancelled) {
          setApiError(
            "Unable to connect to GlowLog backend. Please check whether FastAPI is running."
          );
        }

      } finally {

        if (!cancelled) {
          setLoadingProfile(false);
        }

      }
    };

    loadProfile();

    return () => {
      cancelled = true;
    };

  }, []);

  // =====================================
  // UPDATE PROFILE FIELDS
  // =====================================

  const updateField = (field, value) => {

    setProfile((previous) => ({
      ...previous,
      [field]: value,
    }));

    setSaved(false);
  };

  // =====================================
  // SELECT / DESELECT MULTIPLE OPTIONS
  // =====================================

  const toggleSelection = (field, value) => {

    const current = profile[field];

    const updated = current.includes(value)
      ? current.filter((item) => item !== value)
      : [...current, value];

    updateField(field, updated);
  };

  // =====================================
  // SAVE PROFILE TO BACKEND
  // =====================================

  const saveProfile = async () => {

    try {

      setSaving(true);
      setSaved(false);
      setApiError("");

      const response = await fetch(
        "http://localhost:8000/api/profile/",
        {
          method: "PUT",

          headers: {
            "Content-Type": "application/json",
          },

          body: JSON.stringify({

            skin_type: profile.skinType,

            concerns: profile.concerns,

            fragrances: profile.fragrances,

            avoid_ingredients: profile.avoidIngredients,

            favourite_brands: profile.favouriteBrands,

            monthly_budget: profile.monthlyBudget,

          }),
        }
      );

      if (!response.ok) {
        throw new Error("Unable to save profile.");
      }

      const data = await response.json();

      // Update frontend with backend response
      setProfile({
        skinType: data.skin_type,
        concerns: data.concerns || [],
        fragrances: data.fragrances || [],
        avoidIngredients: data.avoid_ingredients || "",
        favouriteBrands: data.favourite_brands || "",
        monthlyBudget: data.monthly_budget || "flexible",
      });

      setSaved(true);
      setHasSavedProfile(true);

    } catch (error) {

      setApiError(
        "Profile could not be saved. Please check your backend connection."
      );

    } finally {

      setSaving(false);

    }
  };

  // =====================================
  // PAGE UI
  // =====================================

  return (

    <div className="profile-page">

      {/* PAGE HEADING */}

      <section className="profile-heading">

        <div>

          <p className="eyebrow">
            GET TO KNOW YOURSELF
          </p>

          <h1>
            Your beauty profile<span>.</span>
          </h1>

          <p>
            Tell us what your skin needs and what you love.
            We'll use these preferences to personalize your
            product evaluations.
          </p>

        </div>

        <div className="profile-heading-icon">
          <Sparkles size={35} />
        </div>

      </section>

      {/* SAVED INDICATOR */}

      {hasSavedProfile && saved && (

        <div className="saved-indicator">

          <Check size={17} />

          Your beauty profile has been saved.

        </div>

      )}

      {/* PROFILE FORM */}

      <div className="profile-form">

        {/* LOADING MESSAGE */}

        {loadingProfile && (

          <p className="api-message">
            Loading your beauty profile...
          </p>

        )}

        {/* ERROR MESSAGE */}

        {apiError && (

          <div className="api-error">
            {apiError}
          </div>

        )}

        {/* ============================= */}
        {/* SKIN TYPE */}
        {/* ============================= */}

        <section className="form-section">

          <div className="form-section-heading">

            <div className="form-icon pink">
              <UserRound size={21} />
            </div>

            <div>
              <h2>Skin type</h2>
              <p>What best describes your skin?</p>
            </div>

          </div>

          <div className="choice-grid">

            {skinTypes.map((type) => (

              <button
                type="button"
                key={type}
                className={`choice-card ${
                  profile.skinType === type ? "selected" : ""
                }`}
                onClick={() =>
                  updateField("skinType", type)
                }
              >

                {type}

                {profile.skinType === type && (
                  <Check size={16} />
                )}

              </button>

            ))}

          </div>

        </section>

        {/* ============================= */}
        {/* SKIN CONCERNS */}
        {/* ============================= */}

        <section className="form-section">

          <div className="form-section-heading">

            <div className="form-icon peach">
              <Heart size={21} />
            </div>

            <div>
              <h2>Skin concerns</h2>
              <p>Select all the concerns you want to address.</p>
            </div>

          </div>

          <div className="tag-grid">

            {skinConcerns.map((concern) => (

              <button
                type="button"
                key={concern}
                className={`preference-tag ${
                  profile.concerns.includes(concern)
                    ? "selected"
                    : ""
                }`}
                onClick={() =>
                  toggleSelection("concerns", concern)
                }
              >

                {profile.concerns.includes(concern) && (
                  <Check size={13} />
                )}

                {concern}

              </button>

            ))}

          </div>

        </section>

        {/* ============================= */}
        {/* FRAGRANCE PREFERENCES */}
        {/* ============================= */}

        <section className="form-section">

          <div className="form-section-heading">

            <div className="form-icon lavender">
              <Flower2 size={21} />
            </div>

            <div>
              <h2>Fragrance preferences</h2>
              <p>What fragrance families do you enjoy?</p>
            </div>

          </div>

          <div className="tag-grid">

            {fragranceNotes.map((note) => (

              <button
                type="button"
                key={note}
                className={`preference-tag ${
                  profile.fragrances.includes(note)
                    ? "selected"
                    : ""
                }`}
                onClick={() =>
                  toggleSelection("fragrances", note)
                }
              >

                {profile.fragrances.includes(note) && (
                  <Check size={13} />
                )}

                {note}

              </button>

            ))}

          </div>

        </section>

        {/* ============================= */}
        {/* INGREDIENTS TO AVOID */}
        {/* ============================= */}

        <section className="form-section">

          <div className="form-section-heading">

            <div className="form-icon green">
              <ShieldCheck size={21} />
            </div>

            <div>
              <h2>Ingredients to avoid</h2>
              <p>
                List any ingredients you prefer to stay away from.
              </p>
            </div>

          </div>

          <textarea
            className="profile-textarea"
            placeholder="Example: Fragrance, certain essential oils, specific ingredients..."
            value={profile.avoidIngredients}
            onChange={(e) =>
              updateField("avoidIngredients", e.target.value)
            }
            rows={4}
          />

        </section>

        {/* ============================= */}
        {/* FAVOURITE BRANDS */}
        {/* ============================= */}

        <section className="form-section">

          <div className="form-section-heading">

            <div className="form-icon peach">
              <Tag size={21} />
            </div>

            <div>
              <h2>Favourite brands</h2>
              <p>Which beauty brands do you usually prefer?</p>
            </div>

          </div>

          <input
            className="profile-input"
            type="text"
            placeholder="Example: CeraVe, Minimalist, Nykaa, Zara..."
            value={profile.favouriteBrands}
            onChange={(e) =>
              updateField("favouriteBrands", e.target.value)
            }
          />

        </section>

        {/* ============================= */}
        {/* MONTHLY BEAUTY BUDGET */}
        {/* ============================= */}

        <section className="form-section">

          <div className="form-section-heading">

            <div className="form-icon lavender">
              <Wallet size={21} />
            </div>

            <div>
              <h2>Monthly beauty budget</h2>
              <p>How much do you generally spend per month?</p>
            </div>

          </div>

          <div className="choice-grid budget-grid">

            {budgetOptions.map((budget) => (

              <button
                type="button"
                key={budget.value}
                className={`choice-card ${
                  profile.monthlyBudget === budget.value
                    ? "selected"
                    : ""
                }`}
                onClick={() =>
                  updateField("monthlyBudget", budget.value)
                }
              >

                {budget.label}

                {profile.monthlyBudget === budget.value && (
                  <Check size={16} />
                )}

              </button>

            ))}

          </div>

        </section>

        {/* ============================= */}
        {/* SAVE PROFILE */}
        {/* ============================= */}

        <div className="save-profile-area">

          <div>

            <h3>Your preferences, your rules.</h3>

            <p>
              You can update your beauty profile whenever you like.
            </p>

          </div>

          <button
            type="button"
            className="primary-button save-button"
            onClick={saveProfile}
            disabled={saving || loadingProfile}
          >

            {saving ? (

              "Saving..."

            ) : saved ? (

              <>
                <Check size={18} />
                Profile saved
              </>

            ) : (

              <>
                <Save size={18} />
                Save my profile
              </>

            )}

          </button>

        </div>

      </div>

    </div>

  );
}

export default BeautyProfile;
