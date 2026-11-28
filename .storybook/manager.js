import { addons } from "storybook/manager-api";
import { create } from "storybook/theming";

addons.setConfig({
  theme: create({
    base: "light",
    brandTitle: "Manual de marca · Universidad Distrital",
    brandUrl: "https://github.com/Juferoga/ud-manual-marca",
    brandImage: "./marca/svg/udistrital-color.svg",
    brandTarget: "_blank",
    colorPrimary: "#E4032E",
    colorSecondary: "#E4032E",
    fontBase: 'Lato, "Segoe UI", system-ui, sans-serif',
    appBg: "#F7F7F7",
    appBorderRadius: 6,
    textColor: "#000000",
    barSelectedColor: "#E4032E",
  }),
});
