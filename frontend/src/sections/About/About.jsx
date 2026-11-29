import { useEffect, useRef } from "react";
import { profile } from "../../data/portfolio";
import useNearViewport from "../../lib/useNearViewport";
import initAbout from "./aboutEngine";
import "./about.css";

/* heading letters / words are rendered here; the engine only animates them */
const Letters = ({ text }) =>
  [...text].map((c, i) => (
    <span className="ch" key={i}>
      {c}
    </span>
  ));
const Words = ({ text }) =>
  text
    .split(/(\s+)/)
    .filter(Boolean)
    .map((t, i) =>
      /^\s+$/.test(t) ? (
        " "
      ) : (
        <span className="hw" key={i}>
          <Letters text={t} />
        </span>
      ),
    );

const DEV = "DEVELOPER";

/* a paragraph word; `slot` = the letter that DEVELOPER's matching glyph lands in */
const Key = ({ pre = "", slot, post = "" }) => (
  <span className="copy-word key">
    <span className="target-word">
      {pre}
      <span className="slot" data-letter={slot.toUpperCase()}>
        {slot}
      </span>
      {post}
    </span>
  </span>
);

export default function About() {
  const ref = useRef(null);
  const near = useNearViewport(ref, "30% 0px");

  useEffect(() => {
    if (!near) return undefined;
    return initAbout(ref.current, { portrait: profile.portrait });
  }, [near]);

  return (
    <div className="sec sec-about pinned" id="about" ref={ref}>
      <section className="about" id="aboutRoot" aria-label="About">
        <div className="stage" id="aboutStage">
          <div className="desk" id="desk" aria-hidden="true" />

          <h2
            className="sentence"
            id="aboutSentence"
            aria-label="I turn sketches into products for teams that ship."
          >
            <span className="ln" aria-hidden="true">
              <Words text="I turn " />
              <b className="live" data-k="sketch">
                <Letters text="sketches" />
              </b>
            </span>
            <span className="ln" aria-hidden="true">
              <Words text="into " />
              <b className="live" data-k="product">
                <Letters text="products" />
              </b>{" "}
              <Words text="for" />
            </span>
            <span className="ln" aria-hidden="true">
              <b className="live" data-k="team">
                <Letters text="teams" />
              </b>{" "}
              <Words text="that " />
              <b className="live em" data-k="ship">
                <Letters text="ship." />
              </b>
            </span>
          </h2>

          <h3
            className="developer-word"
            id="developerWord"
            aria-label="Developer"
          >
            {[...DEV].map((c, i) => (
              <span className="dev-letter" key={i}>
                {c}
              </span>
            ))}
          </h3>

          <p
            className="para"
            id="para"
            aria-label="I turn ideas into thoughtful design, create invented experiences and thoughtful products with an approach built for performance and creative thinking."
          >
            <span className="copy-word">I</span>{" "}
            <span className="copy-word">turn</span>{" "}
            <span className="copy-word">ideas</span>{" "}
            <span className="copy-word">into</span>{" "}
            <span className="copy-word serif">thoughtful</span>{" "}
            <Key slot="D" post="esign," /> <Key pre="cr" slot="e" post="ate" />{" "}
            <Key pre="in" slot="v" post="ented" />{" "}
            <Key pre="experi" slot="e" post="nces" />{" "}
            <span className="copy-word">and</span>{" "}
            <Key pre="thoughtfu" slot="l" />{" "}
            <Key pre="pr" slot="o" post="ducts" />{" "}
            <span className="copy-word">with</span>{" "}
            <span className="copy-word">an</span>{" "}
            <Key pre="a" slot="p" post="proach" />{" "}
            <span className="copy-word">built</span>{" "}
            <span className="copy-word">for</span>{" "}
            <Key pre="p" slot="e" post="rformance" />{" "}
            <span className="copy-word">and</span>{" "}
            <Key pre="c" slot="r" post="eative" />{" "}
            <span className="copy-word serif">thinking.</span>
          </p>
        </div>
      </section>
    </div>
  );
}
