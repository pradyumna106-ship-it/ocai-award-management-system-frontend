import { ArrowRight, ShieldCheck, Sparkles, Star, Trophy, Users } from "lucide-react";
import { Link } from "react-router-dom";

export default function LandingPage() {
  const categories = [
    {
      icon: Sparkles,
      title: "Young Innovator",
      text: "Bold ideas with the power to reshape tomorrow.",
    },
    {
      icon: Users,
      title: "Community Champion",
      text: "Exceptional service that brings people together.",
    },
    { icon: Star, title: "Creative Excellence", text: "Original work that moves culture forward." },
  ];
  return (
    <>
      <section className="relative overflow-hidden bg-[#35101f] text-white">
        <div className="hero-orb left-[-8rem] top-20 size-72 bg-[#7d284c]" />
        <div className="hero-orb right-[-4rem] top-[-4rem] size-96 bg-[#D4AF37]/15" />
        <div className="shell relative grid min-h-[690px] items-center gap-14 py-20 lg:grid-cols-[1.15fr_.85fr]">
          <div className="max-w-3xl">
            <div className="eyebrow border-white/20 bg-white/8 text-[#E4C65C]">
              <span className="size-1.5 rounded-full bg-[#E4C65C]" /> Nominations are now open
            </div>
            <h1 className="mt-8 font-display text-6xl leading-[.98] tracking-[-.04em] sm:text-7xl lg:text-[5.5rem]">
              Greatness deserves to be <span className="italic text-[#E4C65C]">seen.</span>
            </h1>
            <p className="mt-7 max-w-xl text-lg leading-8 text-white/65">
              Celebrate the individuals whose ideas, courage, and commitment are shaping stronger
              communities.
            </p>
            <div className="mt-10 flex flex-col gap-3 sm:flex-row">
              <Link className="btn-gold" to="/nominate">
                Nominate now <ArrowRight size={17} />
              </Link>
              <Link className="btn-light" to="/awards">
                Explore awards
              </Link>
            </div>
            <div className="mt-14 flex flex-wrap gap-8 border-t border-white/10 pt-7">
              {[
                ["12", "Award categories"],
                ["3", "Age groups"],
                ["30 Jun", "Closing date"],
              ].map(([value, label]) => (
                <div key={label}>
                  <p className="font-display text-2xl text-[#E4C65C]">{value}</p>
                  <p className="mt-1 text-xs uppercase tracking-widest text-white/40">{label}</p>
                </div>
              ))}
            </div>
          </div>
          <div className="relative mx-auto hidden h-[470px] w-full max-w-md lg:block">
            <div className="absolute inset-8 rotate-6 rounded-[2.5rem] border border-[#D4AF37]/30 bg-[#5B1735]" />
            <div className="absolute inset-8 -rotate-3 rounded-[2.5rem] border border-white/10 bg-white/5 backdrop-blur">
              <div className="grid h-full place-items-center p-10 text-center">
                <div>
                  <div className="mx-auto grid size-28 place-items-center rounded-full border border-[#D4AF37]/35 bg-[#D4AF37]/10">
                    <Trophy className="text-[#E4C65C]" size={48} strokeWidth={1.3} />
                  </div>
                  <p className="mt-9 text-xs font-bold uppercase tracking-[.35em] text-[#E4C65C]">
                    OCAI Awards
                  </p>
                  <p className="mt-3 font-display text-5xl">2026</p>
                  <div className="mx-auto mt-8 h-px w-24 bg-gradient-to-r from-transparent via-[#D4AF37] to-transparent" />
                  <p className="mt-7 text-sm leading-6 text-white/55">
                    Honouring extraordinary people.
                    <br />
                    Inspiring what comes next.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>
      <section className="shell py-24">
        <div className="grid gap-10 lg:grid-cols-[.8fr_1.2fr]">
          <div>
            <p className="section-kicker">Featured recognition</p>
            <h2 className="section-title mt-4">
              Every contribution
              <br />
              has a story.
            </h2>
            <p className="mt-6 max-w-md text-base leading-7 text-[#6f6267]">
              Our categories recognise achievement across innovation, leadership, creativity, and
              community impact.
            </p>
            <Link
              to="/awards"
              className="mt-8 inline-flex items-center gap-2 text-sm font-bold text-[#5B1735]"
            >
              View all categories <ArrowRight size={16} />
            </Link>
          </div>
          <div className="grid gap-4 sm:grid-cols-3">
            {categories.map(({ icon: Icon, title, text }, index) => (
              <div className="award-feature group" key={title}>
                <span className="text-xs font-bold text-[#5B1735]/35">0{index + 1}</span>
                <Icon className="mt-12 text-[#B08E27]" size={28} strokeWidth={1.5} />
                <h3 className="mt-7 font-display text-2xl text-[#35101f]">{title}</h3>
                <p className="mt-3 text-sm leading-6 text-[#76686e]">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section id="how-it-works" className="border-y border-[#5B1735]/8 bg-white py-24">
        <div className="shell">
          <div className="text-center">
            <p className="section-kicker">A considered process</p>
            <h2 className="section-title mt-4">Nominate in three simple steps</h2>
          </div>
          <div className="relative mt-16 grid gap-8 md:grid-cols-3">
            <div className="absolute left-[16%] right-[16%] top-7 hidden border-t border-dashed border-[#D4AF37]/50 md:block" />
            {[
              [
                "01",
                "Choose an award",
                "Find the category that best reflects the nominee’s contribution.",
              ],
              [
                "02",
                "Tell their story",
                "Share the details and impact that make their work exceptional.",
              ],
              [
                "03",
                "Track the journey",
                "Follow your submission status from your personal dashboard.",
              ],
            ].map(([number, title, text]) => (
              <div key={number} className="relative text-center">
                <span className="relative mx-auto grid size-14 place-items-center rounded-full border border-[#D4AF37]/50 bg-white font-display text-lg text-[#5B1735]">
                  {number}
                </span>
                <h3 className="mt-6 font-display text-2xl text-[#35101f]">{title}</h3>
                <p className="mx-auto mt-3 max-w-xs text-sm leading-6 text-[#76686e]">{text}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
      <section className="shell py-24">
        <div className="overflow-hidden rounded-[2rem] bg-[#5B1735] px-7 py-14 text-center text-white shadow-2xl shadow-[#5B1735]/20 sm:px-14">
          <ShieldCheck className="mx-auto text-[#E4C65C]" size={35} />
          <h2 className="mx-auto mt-5 max-w-2xl font-display text-4xl sm:text-5xl">
            Someone extraordinary deserves your nomination.
          </h2>
          <p className="mx-auto mt-5 max-w-lg text-sm leading-7 text-white/60">
            Give their work the recognition it deserves. Submissions close 30 June 2026.
          </p>
          <Link to="/nominate" className="btn-gold mt-8">
            Start a nomination <ArrowRight size={17} />
          </Link>
        </div>
      </section>
    </>
  );
}
