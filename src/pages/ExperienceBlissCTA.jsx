import { useState } from "react";
import { Link } from "react-router-dom";
import { playKnobTick } from "../utils/audioSynth";
import "./ExperienceBlissCTA.css";

const ExperienceBlissCTA = () => {
    const [connected, setConnected] = useState(true);

    const handleToggleJack = () => {
        playKnobTick();
        setConnected((prev) => !prev);
    };

    return (
        <section
            className="bliss-bridge-section"
            aria-label="Plug In and Experience Bliss"
        >
            <div className="bliss-bridge-inner">
                <div className="bliss-bridge-card">
                    <div className="bliss-copy">
                        <span className="bliss-eyebrow">
                            <i className="material-icons" aria-hidden="true">
                                bolt
                            </i>
                            1/4&quot; TRS ANALOG BRIDGE
                        </span>
                        <h2>PLUG IN &amp; EXPERIENCE BLISS.</h2>
                        <p>
                            Every EarCandy piece ships with color-braided
                            cables, tactile dials, and studio-tuned drivers
                            ready for your desk or living room.
                        </p>
                    </div>

                    <div className="bliss-actions">
                        <button
                            type="button"
                            className={`bliss-jack-toggle${connected ? " is-connected" : ""}`}
                            onClick={handleToggleJack}
                        >
                            <span className="bliss-jack-led" />
                            <span>
                                {connected
                                    ? "JACK: CONNECTED"
                                    : "JACK: STANDBY"}
                            </span>
                        </button>

                        <Link to="/shop" className="bliss-shop-cta">
                            <span>EXPLORE ALL PRODUCTS</span>
                            <i className="material-icons" aria-hidden="true">
                                arrow_forward
                            </i>
                        </Link>
                    </div>
                </div>
            </div>
        </section>
    );
};

export default ExperienceBlissCTA;
