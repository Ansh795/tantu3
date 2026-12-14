import React from "react";

// Accessible star display + optional input.
function StarRating({
  value = 0,
  onChange,
  size = 16,
  readOnly = true,
  label,
}) {
  const stars = [1, 2, 3, 4, 5];

  if (readOnly) {
    const rounded = Math.round(Number(value) * 2) / 2;
    return (
      <span
        className="star-rating"
        role="img"
        aria-label={`${Number(value).toFixed(1)} out of 5 stars`}
        title={`${Number(value).toFixed(1)} / 5`}
      >
        {stars.map((star) => (
          <span
            key={star}
            className={
              "star" +
              (rounded >= star ? " full" : rounded >= star - 0.5 ? " half" : "")
            }
            style={{ fontSize: size }}
            aria-hidden="true"
          >
            ★
          </span>
        ))}
      </span>
    );
  }

  return (
    <span className="star-rating star-rating-input" role="group" aria-label={label || "Choose a rating"}>
      {stars.map((star) => (
        <button
          key={star}
          type="button"
          className={"star-button" + (value >= star ? " active" : "")}
          style={{ fontSize: size }}
          onClick={() => onChange && onChange(star)}
          aria-label={`${star} star${star === 1 ? "" : "s"}`}
          aria-pressed={value === star}
        >
          ★
        </button>
      ))}
    </span>
  );
}

export default StarRating;
