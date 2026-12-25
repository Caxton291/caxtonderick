const ready = window.CAXTON_SUPABASE_URL && window.CAXTON_SUPABASE_ANON_KEY &&
  !window.CAXTON_SUPABASE_URL.includes("YOUR-PROJECT-ID") &&
  !window.CAXTON_SUPABASE_ANON_KEY.includes("YOUR_SUPABASE");
const db = ready && window.supabase ? window.supabase.createClient(window.CAXTON_SUPABASE_URL, window.CAXTON_SUPABASE_ANON_KEY) : null;
const loginPanel = document.getElementById("login-panel");
const dashboard = document.getElementById("dashboard-panel");
const loginMessage = document.getElementById("login-message");

function el(tag, cls, value) {
  const node = document.createElement(tag);
  if (cls) node.className = cls;
  if (value !== undefined) node.textContent = value;
  return node;
}
function showSession(session) {
  loginPanel.hidden = !!session;
  dashboard.hidden = !session;
  if (session) {
    document.getElementById("admin-user").textContent = session.user.email;
    loadDashboard();
  }
}
async function loadDashboard() {
  const [reviewsRes, requestsRes] = await Promise.all([
    db.from("reviews").select("*").order("created_at", { ascending: false }),
    db.from("work_requests").select("*").order("created_at", { ascending: false })
  ]);
  if (reviewsRes.error || requestsRes.error) {
    document.getElementById("admin-reviews").textContent = "Could not load dashboard data. Confirm this account has been added as an administrator in the database.";
    document.getElementById("admin-requests").textContent = "Data unavailable.";
    return;
  }
  const reviews = reviewsRes.data || [];
  const requests = requestsRes.data || [];
  const pendingReviews = reviews.filter(x => x.status === "pending").length;
  const pendingRequests = requests.filter(x => x.status === "pending").length;
  const stats = document.getElementById("admin-stats");
  stats.replaceChildren();
  [[reviews.length,"Total reviews"],[pendingReviews,"Reviews awaiting approval"],[requests.length,"Work requests"],[pendingRequests,"New requests"]].forEach(([n,label]) => {
    const box = el("div","admin-stat");
    box.append(el("strong","",String(n)),el("span","",label)); stats.append(box);
  });
  renderReviews(reviews);
  renderRequests(requests);
}
function renderReviews(items) {
  const host = document.getElementById("admin-reviews"); host.replaceChildren();
  if (!items.length) { host.append(el("p","reviews-empty","No reviews submitted yet.")); return; }
  items.forEach(item => {
    const card = el("article","admin-item");
    const head = el("div","admin-item-head");
    head.append(el("strong","",item.reviewer_name),el("span","review-stars","★".repeat(item.rating)+"☆".repeat(5-item.rating)));
    card.append(head,el("p","",item.review_text),el("small","",`${item.service} · ${new Date(item.created_at).toLocaleString()} · ${item.status}`));
    const actions = el("div","admin-actions");
    if (item.status !== "approved") actions.append(actionButton("Approve","button button-primary",()=>changeReview(item.id,"approved")));
    if (item.status !== "rejected") actions.append(actionButton("Reject","button button-quiet",()=>changeReview(item.id,"rejected")));
    actions.append(actionButton("Delete","button button-danger",()=>deleteReview(item.id)));
    card.append(actions); host.append(card);
  });
}
function renderRequests(items) {
  const host = document.getElementById("admin-requests"); host.replaceChildren();
  if (!items.length) { host.append(el("p","reviews-empty","No work requests received yet.")); return; }
  items.forEach(item => {
    const card = el("article","admin-item");
    card.append(el("h3","",item.client_name));
    card.append(el("p","",item.project_description));
    card.append(el("small","",`${item.service_requested} · ${item.client_email} · ${item.client_phone}`));
    card.append(el("small","",`Budget: ${item.estimated_budget || "Not specified"} · Preferred date: ${item.preferred_date || "Not specified"} · Received: ${new Date(item.created_at).toLocaleString()}`));
    const actions = el("div","admin-actions");
    const select = document.createElement("select");
    [["pending","Pending"],["in_progress","In progress"],["completed","Completed"],["declined","Declined"]].forEach(([value,label]) => {
      const option = document.createElement("option"); option.value=value; option.textContent=label; select.append(option);
    });
    select.value=item.status;
    select.addEventListener("change",()=>updateRequest(item.id,select.value));
    actions.append(select,actionButton("Delete","button button-danger",()=>deleteRequest(item.id)));
    card.append(actions); host.append(card);
  });
}
function actionButton(label, cls, callback) {
  const button = el("button",cls,label); button.type="button"; button.addEventListener("click",callback); return button;
}
async function changeReview(id,status) {
  const {error}=await db.from("reviews").update({status}).eq("id",id);
  if(error) alert("Could not update review: "+error.message); else loadDashboard();
}
async function deleteReview(id) {
  if(!confirm("Permanently delete this review?")) return;
  const {error}=await db.from("reviews").delete().eq("id",id);
  if(error) alert("Could not delete review: "+error.message); else loadDashboard();
}
async function updateRequest(id,status) {
  const {error}=await db.from("work_requests").update({status}).eq("id",id);
  if(error) alert("Could not update request: "+error.message); else loadDashboard();
}
async function deleteRequest(id) {
  if(!confirm("Permanently delete this work request?")) return;
  const {error}=await db.from("work_requests").delete().eq("id",id);
  if(error) alert("Could not delete request: "+error.message); else loadDashboard();
}
document.getElementById("login-form").addEventListener("submit",async event=>{
  event.preventDefault();
  if(!db){loginMessage.textContent="Add your Supabase URL and anon key to supabase-config.js first.";return;}
  loginMessage.textContent="Signing in…";
  const {data,error}=await db.auth.signInWithPassword({
    email:document.getElementById("admin-email").value,
    password:document.getElementById("admin-password").value
  });
  if(error){loginMessage.textContent="Sign-in failed. Check your email and password.";return;}
  showSession(data.session);
});
document.getElementById("logout-button").addEventListener("click",async()=>{await db.auth.signOut();showSession(null);});
if (!db) loginMessage.textContent="Database not configured yet. Follow SETUP.md before using the dashboard.";
else db.auth.getSession().then(({data})=>showSession(data.session)).catch(()=>showSession(null));
