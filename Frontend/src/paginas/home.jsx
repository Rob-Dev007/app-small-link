import Hero from "../components/home/Hero";
import Steps from "../components/home/Steps";
import Bento from "../components/home/Bento";
import Plans from "../components/home/Plans";
import Faq from "../components/home/Faq";
import CtaFinal from "../components/home/CtaFinal";

const Home = ()=>(
    <div id="top">
        <Hero />
        <Steps />
        <Bento />
        <Plans />
        <Faq />
        <CtaFinal />
    </div>
);

export default Home;
