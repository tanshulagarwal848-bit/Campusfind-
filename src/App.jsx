import { useState, useEffect } from "react";
import Auth from "./auth";
import { supabase } from "./supabase";
import "./App.css";

function App() {
  const [showAuth, setShowAuth] = useState(false);
  const [showReport, setShowReport] = useState(false);
  const[claimItem,setClaimItem]=useState(null);
  const[claimMessage,setClaimMessage]=useState("");
  const [claims, setClaims] = useState([]);
  const [showClaims,setShowClaims]= useState(false);
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All Items");
  const [items, setItems] = useState([]);
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);

  const [form, setForm] = useState({
    item_name: "",
    description: "",
    category: "Electronics",
    location: "",
    item_type: "Lost",
    item_date: "",
  });

  const fetchItems = async () => {
    const { data: lost, error: lostError } = await supabase
      .from("lost_items")
      .select("*")
      .order("created_at", { ascending: false });

    const { data: found, error: foundError } = await supabase
      .from("found_items")
      .select("*")
      .order("created_at", { ascending: false });

    if (lostError || foundError) {
      setMessage("Could not load items.");
      return;
    }

    const lostItems = (lost || []).map((item) => ({
  ...item,
  status: item.status || "Lost",
  date: item.lost_date,
  emoji: "🔎",
}));

    const foundItems = (found || []).map((item) => ({
  ...item,
  status: item.status || "Found",
  date: item.found_date,
  emoji: "🎁",
}));

    setItems([...lostItems, ...foundItems]);
  };

  useEffect(() => {
    fetchItems();
  }, []);

  const handleReport = async (e) => {
    e.preventDefault();
    setLoading(true);
    setMessage("");

    const { data: { user }, error: userError } =
      await supabase.auth.getUser();

    if (userError || !user) {
      setMessage("Please login first!");
      setLoading(false);
      setShowAuth(true);
      return;
    }

    const table =
      form.item_type === "Lost" ? "lost_items" : "found_items";

    const dateField =
      form.item_type === "Lost" ? "lost_date" : "found_date";

    const reportData = {
      user_id: user.id,
      item_name: form.item_name,
      description: form.description,
      category: form.category,
      location: form.location,
      [dateField]: form.item_date,
      status: form.item_type.toLowerCase(),
    };

    const { error } = await supabase
      .from(table)
      .insert(reportData);

    if (error) {
      setMessage(error.message);
    } else {
      setMessage("Item reported successfully!");
      setForm({
        item_name: "",
        description: "",
        category: "Electronics",
        location: "",
        item_type: "Lost",
        item_date: "",
      });
      await fetchItems();
      setShowReport(false);
    }

    setLoading(false);
  };
  const handleClaim = async () => {
  const { data: { user } } = await supabase.auth.getUser();

  if (!user) {
    setMessage("Please login first!");
    setShowAuth(true);
    return;
  }

  if (!claimMessage.trim()) {
    alert("Please enter a claim message!");
    return;
  }

  const { error } = await supabase.from("claims").insert({
    user_id: user.id,
    item_type: "found",
    item_id: claimItem.id,
    claim_message: claimMessage,
    status: "pending"
  });

  if (error) {
    alert(error.message);
  } else {
    alert("Claim request submitted successfully!");
    setClaimItem(null);
    setClaimMessage("");
  }
};
  const fetchClaims = async () => {
  const { data, error } = await supabase
    .from("claims")
    .select("*")
    .order("created_at", { ascending: false });

  if (error) {
    console.log(error.message);
  } else {
    setClaims(data || []);
  }
};

  const filteredItems = items.filter((item) => {
    const matchesSearch =
      item.item_name.toLowerCase().includes(search.toLowerCase()) ||
      item.location.toLowerCase().includes(search.toLowerCase());

    const matchesCategory =
      category === "All Items" ||
String(item.status).trim().toLowerCase() === category.toLowerCase();

    const isNotClaimed = item.status !== "Claimed";

    return matchesSearch && matchesCategory && isNotClaimed;
  });

  return (
    <div className="app">
      <nav className="navbar">
        <div className="brand">
          <div className="brand-icon">🔎</div>
          <span>
            Campus<span className="brand-highlight">Find</span>
          </span>
        </div>

        <div className="nav-links">
          <a href="#home">Home</a>
          <a href="#items">Browse Items</a>
          <a href="#about">About</a>
        </div>

        <button className="login-btn" onClick={() => setShowAuth(!showAuth)}>
          Sign In
        </button>
      </nav>

      {showAuth && <Auth />}

      <section className="hero" id="home">
        <div className="hero-badge">
          🎓 College Lost & Found Portal
        </div>

        <h1>
          Lost something?
          <br />
          <span>Let's find it together.</span>
        </h1>

        <p>
          Your campus community is here to help.
          Find lost belongings or report something you've found.
        </p>

        <div className="search-box">
          <span>🔍</span>
          <input
            type="text"
            placeholder="Search items, locations..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button onClick={() => document.getElementById("items").scrollIntoView()}>
            Search
          </button>
        </div>

        <div className="hero-stats">
          <div><strong>{items.length}</strong><span>Reported Items</span></div>
          <div><strong>Poornima</strong><span>University</span></div>
          <div><strong>24/7</strong><span>Community Support</span></div>
        </div>
      </section>

      <section className="items-section" id="items">
        <div className="section-heading">
          <div>
            <span className="small-label">CAMPUS COMMUNITY</span>
            <h2>Recently Reported Items</h2>
            <p>Browse lost and found belongings around your campus.</p>
          </div>

          <button
            className="report-btn"
            onClick={() => {
              setShowReport(!showReport);
              setMessage("");
            }}
          >
            + Report an Item
          </button>
          <button
  onClick={() => {
    setShowClaims(true);
    fetchClaims();
  }}
  style={{
    backgroundColor: "#7c3aed",
    color: "white",
    padding: "10px 18px",
    border: "none",
    borderRadius: "8px",
    cursor: "pointer",
    marginLeft: "10px"
  }}
>
  📩 Claim Requests
</button>
{showClaims && (
  <div style={{
    background: "white",
    padding: "20px",
    borderRadius: "12px",
    margin: "20px 0",
    boxShadow: "0 2px 10px #ddd"
  }}>
    <h2>📩 Claim Requests Dashboard</h2>

    <button onClick={() => setShowClaims(false)}>
      Close
    </button>

    {claims.length === 0 ? (
      <p>No claim requests found.</p>
    ) : (
      claims.map((claim) => (
        <div
          key={claim.id}
          style={{
            border: "1px solid #ddd",
            padding: "15px",
            marginTop: "15px",
            borderRadius: "8px"
          }}
        >
          <h3>Claim Request</h3>

          <p>
            <strong>Item ID:</strong> {claim.item_id}
          </p>

          <p>
            <strong>Claimant ID:</strong> {claim.user_id}
          </p>

          <p>
            <strong>Message:</strong> {claim.claim_message}
          </p>

          <p>
            <strong>Status:</strong> {claim.status}
          </p>
          <div style={{ marginTop: "10px" }}>
  <button
    onClick={async () => {
      
    }}
    style={{
      backgroundColor: "green",
      color: "white",
      padding: "8px 12px",
      border: "none",
      borderRadius: "6px",
      marginRight: "10px"
    }}
  >
    Approve
  </button>

  <button
    onClick={async () => {
      const { error } = await supabase
  .from("claims")
  .update({ status: "approved" })
  .eq("id", claim.id);

if (error) {
  alert(error.message);
} else {
  const { error: itemError } = await supabase
    .from("found_items")
    .update({ status: "Claimed" })
    .eq("id", claim.item_id);

  if (itemError) {
    alert(itemError.message);
  } else {
    const { data: foundItem, error: foundError } = await supabase
  .from("found_items")
  .select("item_name, category")
  .eq("id", claim.item_id)
  .single();

if (foundError) {
  alert(foundError.message);
  return;
}

const { error: lostError } = await supabase
  .from("lost_items")
  .update({ status: "Resolved" })
  .eq("item_name", foundItem.item_name)
  .eq("category", foundItem.category);

if (lostError) {
  alert(lostError.message);
  return;
}
    alert("Claim Approved & Item Claimed!");
    fetchClaims();
    fetchItems();
  }
}
    }}
    style={{
      backgroundColor: "red",
      color: "white",
      padding: "8px 12px",
      border: "none",
      borderRadius: "6px"
    }}
  >
    Reject
  </button>
</div>
        </div>
      ))
    )}
  </div>
)}
        </div>

        {showReport && (
          <form onSubmit={handleReport} className="report-form">
            <h2>Report Lost / Found Item</h2>

            <select
              value={form.item_type}
              onChange={(e) =>
                setForm({ ...form, item_type: e.target.value })
              }
            >
              <option value="Lost">I Lost an Item</option>
              <option value="Found">I Found an Item</option>
            </select>

            <input
              placeholder="Item Name"
              value={form.item_name}
              onChange={(e) =>
                setForm({ ...form, item_name: e.target.value })
              }
              required
            />

            <textarea
              placeholder="Description"
              value={form.description}
              onChange={(e) =>
                setForm({ ...form, description: e.target.value })
              }
              required
            />

            <select
              value={form.category}
              onChange={(e) =>
                setForm({ ...form, category: e.target.value })
              }
            >
              <option>Electronics</option>
              <option>Accessories</option>
              <option>Documents</option>
              <option>Books</option>
              <option>Other</option>
            </select>

            <input
              placeholder="Location (e.g. Library)"
              value={form.location}
              onChange={(e) =>
                setForm({ ...form, location: e.target.value })
              }
              required
            />

            <input
              type="date"
              value={form.item_date}
              onChange={(e) =>
                setForm({ ...form, item_date: e.target.value })
              }
              required
            />

            <button type="submit" disabled={loading}>
              {loading ? "Submitting..." : "Submit Report"}
            </button>

            <p>{message}</p>
          </form>
        )}

        <div className="filters">
          {["All Items", "Lost", "Found"].map((filter) => (
            <button
              key={filter}
              className={category === filter ? "filter active" : "filter"}
              onClick={() => setCategory(filter)}
            >
              {filter}
            </button>
          ))}
        </div>

        <div className="items-grid">
          {filteredItems.map((item) => (
            <div className="item-card" key={item.id}>
              <div className="item-image">
                <span>{item.emoji}</span>
                <span className={item.status === "Lost" ? "status lost" : "status found"}>
                  {item.status}
                </span>
              </div>

              <div className="item-info">
                <span className="item-category">{item.category}</span>
                <h3>{item.item_name}</h3>
                <p>📍 {item.location}</p>
                <p>📅 {item.date || "Date not specified"}</p>
                <p>{item.description}</p>
                {String(item.status).trim().toLowerCase() === "found" && (
  <button
    onClick={() => setClaimItem(item)}
    style={{
      backgroundColor: "#2563eb",
      color: "white",
      padding: "8px 15px",
      border: "none",
      borderRadius: "8px",
      cursor: "pointer",
      marginTop: "10px"
    }}
  >
    Claim Request
  </button>
)}
                {items.some((otherItem) =>
  otherItem.id !== item.id &&
  otherItem.status !== item.status &&
  otherItem.item_name?.toLowerCase() === item.item_name?.toLowerCase() &&
  otherItem.category === item.category
) && (
  <p style={{ color: "green", fontWeight: "bold" }}>
    ✅ Possible Match Found!
  </p>
)}
              </div>
            </div>
          ))}
        </div>
        {claimItem && (
  <div style={{
    background: "white",
    padding: "20px",
    borderRadius: "12px",
    margin: "20px 0",
    boxShadow: "0 2px 10px #ddd"
  }}>
    <h3>Claim Item: {claimItem.item_name}</h3>

    <textarea
      placeholder="Why is this item yours? Describe identifying details..."
      value={claimMessage}
      onChange={(e) => setClaimMessage(e.target.value)}
      style={{
        width: "100%",
        padding: "10px",
        marginTop: "10px"
      }}
    />

    <button onClick={handleClaim}>
      Submit Claim
    </button>

    <button onClick={() => setClaimItem(null)}>
      Cancel
    </button>
  </div>
)}

        {filteredItems.length === 0 && (
          <p className="empty-message">No matching items found.</p>
        )}
      </section>

      <footer id="about">
        <div className="brand">
          <div className="brand-icon">🔎</div>
          <span>
            Campus<span className="brand-highlight">Find</span>
          </span>
        </div>
        <p>Bringing lost belongings back to their owners.</p>
        <span className="copyright">
          © 2026 CampusFind · College Lost & Found Portal
        </span>
      </footer>
    </div>
  );
}

export default App;