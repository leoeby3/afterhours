import { CITIES } from "@/data/cities";
import { CityCard } from "@/components/cards";
import { Container, Page } from "@/components/ui";

export default function Cities() {
  return (
    <Page className="pt-28 lg:pt-36">
      <Container>
        <div className="eyebrow mb-4 flex items-center gap-2"><span className="h-px w-6 bg-gradient-to-r from-volt to-ember" />Destinations</div>
        <h1 className="display max-w-4xl text-[clamp(3rem,8vw,7rem)] font-light leading-[0.9] tracking-tightest text-white">
          Where are we <span className="italic text-gradient">going out</span> tonight?
        </h1>
        <p className="mt-6 max-w-xl text-lg text-night-300">Each city is hand-curated by locals who know which door to knock on. Pick one and start exploring.</p>
        <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
          {CITIES.map((c, i) => <CityCard key={c.id} city={c} index={i} className={i === 0 ? "sm:col-span-2 lg:col-span-1" : ""} />)}
        </div>
      </Container>
    </Page>
  );
}
