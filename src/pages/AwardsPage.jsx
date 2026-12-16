import { useState } from "react";
import { Search } from "lucide-react";
import { DataState, AwardCard, PageHero } from "../components/Common";
import { useAwards } from "../hooks/useAwards";

export default function AwardsPage() {
  const { awards, loading, error, reload } = useAwards();
  const [search, setSearch] = useState("");
  const [category, setCategory] = useState("All");
  const categories = ["All", ...new Set(awards.map((item) => item.category).filter(Boolean))];
  const filtered = awards.filter(
    (item) =>
      `${item.title} ${item.description}`.toLowerCase().includes(search.toLowerCase()) &&
      (category === "All" || item.category === category),
  );
  return (
    <div>
      <PageHero
        kicker="OCAI Awards 2026"
        title="Find the recognition that fits."
        text="Explore every category and nominate the people whose work deserves a wider stage."
      />
      <section className="shell py-16">
        <div className="flex flex-col gap-3 rounded-2xl border border-[#5B1735]/10 bg-white p-3 shadow-sm sm:flex-row">
          <div className="relative flex-1">
            <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-[#998c91]" size={18} />
            <input
              className="input border-0 bg-[#FAF9F6] pl-11"
              placeholder="Search awards…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
          <select
            className="input sm:w-56"
            value={category}
            onChange={(e) => setCategory(e.target.value)}
          >
            {categories.map((item) => (
              <option key={item}>{item}</option>
            ))}
          </select>
        </div>
        <DataState
          loading={loading}
          error={error}
          onRetry={reload}
          empty={!filtered.length}
          emptyText="Try another search or category."
        />
        {!loading && !error && filtered.length > 0 && (
          <div className="mt-10 grid gap-5 md:grid-cols-2 xl:grid-cols-3">
            {filtered.map((award, index) => (
              <AwardCard key={award.id || award._id || award.title} award={award} index={index} />
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
