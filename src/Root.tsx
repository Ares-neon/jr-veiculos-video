import "./index.css";
import { Composition } from "remotion";
import { IntroVideo } from "./IntroVideo";
import { CasaDoOleoPanther } from "./CasaDoOleoPanther";

export const RemotionRoot: React.FC = () => {
  return (
    <>
      <Composition
        id="IntroVideo"
        component={IntroVideo}
        durationInFrames={330}
        width={1920}
        height={1080}
        fps={30}
        defaultProps={{
          title: "JR Veículos",
          subtitle: "Seu próximo carro está aqui",
          accentColor: "#e63946",
        }}
      />
      <Composition
        id="CasaDoOleoPanther"
        component={CasaDoOleoPanther}
        durationInFrames={895}
        width={1080}
        height={1920}
        fps={30}
        defaultProps={{}}
      />
    </>
  );
};
