const menuButton = document.querySelector(".menu-toggle");
const navLinks = document.querySelector(".nav-links");

if (menuButton && navLinks) {
  menuButton.addEventListener("click", () => {
    const isOpen = navLinks.classList.toggle("open");
    menuButton.setAttribute("aria-expanded", String(isOpen));
    menuButton.setAttribute("aria-label", isOpen ? "Close navigation" : "Open navigation");
  });
  navLinks.querySelectorAll("a").forEach((link) => link.addEventListener("click", () => {
    navLinks.classList.remove("open");
    menuButton.setAttribute("aria-expanded", "false");
    menuButton.setAttribute("aria-label", "Open navigation");
  }));
}
const year = document.getElementById("year");
if (year) year.textContent = new Date().getFullYear();

const configReady = window.CAXTON_SUPABASE_URL &&
  window.CAXTON_SUPABASE_ANON_KEY &&
  !window.CAXTON_SUPABASE_URL.includes("YOUR-PROJECT-ID") &&
  !window.CAXTON_SUPABASE_ANON_KEY.includes("YOUR_SUPABASE");
const supabaseClient = configReady && window.supabase
  ? window.supabase.createClient(window.CAXTON_SUPABASE_URL, window.CAXTON_SUPABASE_ANON_KEY)
  : null;

const setMessage = (id, message, isError = false) => {
  const el = document.getElementById(id);
  if (el) {
    el.textContent = message;
    el.classList.toggle("form-error", isError);
  }
};

function renderReviews(reviews) {
  const list = document.getElementById("reviews-list");
  const average = document.getElementById("average-rating");
  const stars = document.getElementById("average-stars");
  const count = document.getElementById("review-count");
  if (!list) return;

  if (!reviews.length) {
    list.innerHTML = '<p class="reviews-empty">No public reviews yet. Be the first client to share feedback.</p>';
    if (average) average.textContent = "—";
    if (stars) stars.textContent = "☆☆☆☆☆";
    if (count) count.textContent = "No approved reviews yet";
    return;
  }

  const avg = reviews.reduce((sum, item) => sum + Number(item.rating), 0) / reviews.length;
  if (average) average.textContent = avg.toFixed(1) + "/5";
  if (stars) stars.textContent = "★".repeat(Math.round(avg)) + "☆".repeat(5 - Math.round(avg));
  if (count) count.textContent = `${reviews.length} approved ${reviews.length === 1 ? "review" : "reviews"}`;

  list.replaceChildren();
  reviews.forEach((review) => {
    const card = document.createElement("article");
    card.className = "review-card";
    const top = document.createElement("div");
    top.className = "review-card-top";
    const name = document.createElement("strong");
    name.textContent = review.reviewer_name;
    const rating = document.createElement("span");
    rating.className = "review-stars";
    rating.textContent = "★".repeat(Number(review.rating)) + "☆".repeat(5 - Number(review.rating));
    const body = document.createElement("p");
    body.textContent = review.review_text;
    const meta = document.createElement("small");
    const date = review.created_at ? new Date(review.created_at).toLocaleDateString() : "";
    meta.textContent = `${review.service || "Client feedback"}${date ? " · " + date : ""}`;
    top.append(name, rating);
    card.append(top, body, meta);
    list.append(card);
  });
}

async function loadPublicReviews() {
  const list = document.getElementById("reviews-list");
  if (!list) return;
  if (!supabaseClient) {
    list.innerHTML = '<p class="reviews-empty">Reviews will appear here after the database is connected.</p>';
    setMessage("review-form-message", "The review system is not connected yet. Please try again later.");
    return;
  }
  const { data, error } = await supabaseClient.from("reviews")
    .select("id, reviewer_name, service, rating, review_text, created_at")
    .eq("status", "approved").order("created_at", { ascending: false });
  if (error) {
    list.innerHTML = '<p class="reviews-empty">Reviews are temporarily unavailable. Please check back later.</p>';
    console.error("Could not load reviews:", error.message);
    return;
  }
  renderReviews(data || []);
}

const reviewForm = document.getElementById("review-form");
if (reviewForm) {
  reviewForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!supabaseClient) {
      setMessage("review-form-message", "The review system is not configured yet. Please contact Caxton directly.", true);
      return;
    }
    const button = reviewForm.querySelector('button[type="submit"]');
    button.disabled = true;
    button.textContent = "Submitting…";
    const form = new FormData(reviewForm);
    const payload = {
      reviewer_name: String(form.get("reviewer_name") || "").trim(),
      service: String(form.get("service") || ""),
      rating: Number(form.get("rating")),
      review_text: String(form.get("review_text") || "").trim(),
      display_permission: form.get("display_permission") === "yes",
      status: "pending"
    };
    const { error } = await supabaseClient.from("reviews").insert(payload);
    button.disabled = false;
    button.innerHTML = 'Submit review <span>↗</span>';
    if (error) {
      setMessage("review-form-message", "Sorry, your review could not be submitted. Please try again later.", true);
      console.error(error.message);
      return;
    }
    reviewForm.reset();
    setMessage("review-form-message", "Thank you! Your review has been received and is awaiting approval.");
  });
}

const workForm = document.getElementById("work-request-form");
if (workForm) {
  workForm.addEventListener("submit", async (event) => {
    event.preventDefault();
    if (!supabaseClient) {
      setMessage("work-form-message", "The request system is not configured yet. Please contact Caxton via WhatsApp or email.", true);
      return;
    }
    const button = workForm.querySelector('button[type="submit"]');
    button.disabled = true;
    button.textContent = "Sending…";
    const form = new FormData(workForm);
    const payload = {
      client_name: String(form.get("client_name") || "").trim(),
      client_email: String(form.get("client_email") || "").trim(),
      client_phone: String(form.get("client_phone") || "").trim(),
      service_requested: String(form.get("service_requested") || ""),
      project_description: String(form.get("project_description") || "").trim(),
      estimated_budget: String(form.get("estimated_budget") || ""),
      preferred_date: form.get("preferred_date") || null,
      status: "pending"
    };
    const { error } = await supabaseClient.from("work_requests").insert(payload);
    button.disabled = false;
    button.innerHTML = 'Send work request <span>↗</span>';
    if (error) {
      setMessage("work-form-message", "Sorry, your request could not be sent. Please try again or contact me directly.", true);
      console.error(error.message);
      return;
    }
    workForm.reset();
    setMessage("work-form-message", "Your work request has been received. I'll contact you using the details provided.");
  });
}
loadPublicReviews();
