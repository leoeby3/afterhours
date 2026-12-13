import { Link } from "react-router-dom";
import { Compass, Dices } from "lucide-react";
import { Container, Page } from "@/components/ui";

export default function NotFound() {
  return (
    <Page className="pt-32">
      <Container className="grid min-h-[60vh] place-items-center text-center">
        <div>
          <div className="display text-[9rem] italic leading-none text-gradient sm:text-[14rem]">4:04</div>
          <h1 className="display mt-2 text-4xl text-white">This door doesn't open.</h1>
          <p className="mx-auto mt-4 max-w-md text-night-300">The page you're looking for has closed for the night, or never existed. Plenty of others are still open.</p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Link to="/" className="btn btn-lg btn-primary"><Compass className="h-5 w-5" /> Back to explore</Link>
            <Link to="/surprise" className="btn btn-lg btn-ghost"><Dices className="h-5 w-5" /> Surprise me</Link>
          </div>
        </div>
      </Container>
    </Page>
  );
}
