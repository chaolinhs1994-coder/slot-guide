const CACHE_NAME = "slot-guide-20261217-014236";
const CORE_ASSETS = [
  "./",
  "./index.html",
  "./styles.css",
  "./app.js",
  "./manifest.json",
  "./icon.svg",
  "./icon-180.png",
  "./icon-192.png",
  "./icon-512.png",
  "./data/guides.js"
];
const IMAGE_ASSETS = [
  "./images/%E4%B8%BB%E5%BD%B9%E9%8C%A2%E5%BD%A25/%E4%B8%BB%E5%BD%B9%E9%8C%A2%E5%BD%A25_%E5%AF%A6%E6%A9%9F%E6%B5%81%E7%A8%8B%E5%9C%96_%E7%B9%81%E4%B8%AD.jpg",
  "./images/%E4%B8%BB%E5%BD%B9%E9%8C%A2%E5%BD%A25/%E4%B8%BB%E5%BD%B9%E9%8C%A2%E5%BD%A25_%E6%97%A5%E6%96%87%E5%AF%A6%E6%A9%9F%E6%B5%81%E7%A8%8B%E5%9C%96.jpg",
  "./images/%E4%B8%BB%E5%BD%B9%E9%8C%A2%E5%BD%A25/%E4%B8%BB%E5%BD%B9%E9%8C%A2%E5%BD%A25_%E6%B5%81%E7%A8%8B%E5%9C%96.png",
  "./images/%E5%81%B6%E5%83%8F%E5%A4%A7%E5%B8%AB_%E7%99%BE%E8%90%AC%E4%BA%BA%E6%BC%94%E5%94%B1%E6%9C%83_%E4%B8%8B%E4%B8%80%E5%80%8B%E5%BA%8F%E7%AB%A0/%E5%81%B6%E5%83%8F%E5%A4%A7%E5%B8%AB_%E7%99%BE%E8%90%AC%E4%BA%BA%E6%BC%94%E5%94%B1%E6%9C%83_%E4%B8%8B%E4%B8%80%E5%80%8B%E5%BA%8F%E7%AB%A0_%E5%AF%A6%E6%A9%9F%E6%B5%81%E7%A8%8B%E5%9C%96_%E7%B9%81%E4%B8%AD.png",
  "./images/%E5%81%B6%E5%83%8F%E5%A4%A7%E5%B8%AB_%E7%99%BE%E8%90%AC%E4%BA%BA%E6%BC%94%E5%94%B1%E6%9C%83_%E4%B8%8B%E4%B8%80%E5%80%8B%E5%BA%8F%E7%AB%A0/%E5%81%B6%E5%83%8F%E5%A4%A7%E5%B8%AB_%E7%99%BE%E8%90%AC%E4%BA%BA%E6%BC%94%E5%94%B1%E6%9C%83_%E4%B8%8B%E4%B8%80%E5%80%8B%E5%BA%8F%E7%AB%A0_%E6%97%A5%E6%96%87%E5%AF%A6%E6%A9%9F%E6%B5%81%E7%A8%8B%E5%9C%96.webp",
  "./images/%E5%81%B6%E5%83%8F%E5%A4%A7%E5%B8%AB_%E7%99%BE%E8%90%AC%E4%BA%BA%E6%BC%94%E5%94%B1%E6%9C%83_%E4%B8%8B%E4%B8%80%E5%80%8B%E5%BA%8F%E7%AB%A0/%E5%81%B6%E5%83%8F%E5%A4%A7%E5%B8%AB_%E7%99%BE%E8%90%AC%E4%BA%BA%E6%BC%94%E5%94%B1%E6%9C%83_%E4%B8%8B%E4%B8%80%E5%80%8B%E5%BA%8F%E7%AB%A0_%E6%B5%81%E7%A8%8B%E5%9C%96.png",
  "./images/%E5%82%80%E5%84%A1%E9%A6%AC%E6%88%B2%E5%9C%982/%E5%82%80%E5%84%A1%E9%A6%AC%E6%88%B2%E5%9C%982_%E5%AF%A6%E6%A9%9F%E6%B5%81%E7%A8%8B%E5%9C%96_%E7%B9%81%E4%B8%AD.png",
  "./images/%E5%82%80%E5%84%A1%E9%A6%AC%E6%88%B2%E5%9C%982/%E5%82%80%E5%84%A1%E9%A6%AC%E6%88%B2%E5%9C%982_%E6%97%A5%E6%96%87%E5%AF%A6%E6%A9%9F%E6%B5%81%E7%A8%8B%E5%9C%96.webp",
  "./images/%E5%82%80%E5%84%A1%E9%A6%AC%E6%88%B2%E5%9C%982/%E5%82%80%E5%84%A1%E9%A6%AC%E6%88%B2%E5%9C%982_%E6%B5%81%E7%A8%8B%E5%9C%96.png",
  "./images/%E5%87%BA%E5%8C%85%E7%8E%8B%E5%A5%B3_DARKNESS_TRANCE/%E5%87%BA%E5%8C%85%E7%8E%8B%E5%A5%B3_DARKNESS_TRANCE_%E5%AF%A6%E6%A9%9F%E6%B5%81%E7%A8%8B%E5%9C%96_%E7%B9%81%E4%B8%AD.png",
  "./images/%E5%87%BA%E5%8C%85%E7%8E%8B%E5%A5%B3_DARKNESS_TRANCE/%E5%87%BA%E5%8C%85%E7%8E%8B%E5%A5%B3_DARKNESS_TRANCE_%E6%97%A5%E6%96%87%E5%AF%A6%E6%A9%9F%E6%B5%81%E7%A8%8B%E5%9C%96.jpg",
  "./images/%E5%87%BA%E5%8C%85%E7%8E%8B%E5%A5%B3_DARKNESS_TRANCE/%E5%87%BA%E5%8C%85%E7%8E%8B%E5%A5%B3_DARKNESS_TRANCE_%E6%B5%81%E7%A8%8B%E5%9C%96.png",
  "./images/%E5%93%A5%E5%B8%83%E6%9E%97%E6%AE%BA%E6%89%8B2/%E5%93%A5%E5%B8%83%E6%9E%97%E6%AE%BA%E6%89%8B2_%E5%AF%A6%E6%A9%9F%E6%B5%81%E7%A8%8B%E5%9C%96_%E7%B9%81%E4%B8%AD.png",
  "./images/%E5%93%A5%E5%B8%83%E6%9E%97%E6%AE%BA%E6%89%8B2/%E5%93%A5%E5%B8%83%E6%9E%97%E6%AE%BA%E6%89%8B2_%E6%97%A5%E6%96%87%E5%AF%A6%E6%A9%9F%E6%B5%81%E7%A8%8B%E5%9C%96.jpg",
  "./images/%E5%93%A5%E5%B8%83%E6%9E%97%E6%AE%BA%E6%89%8B2/%E5%93%A5%E5%B8%83%E6%9E%97%E6%AE%BA%E6%89%8B2_%E6%B5%81%E7%A8%8B%E5%9C%96.png",
  "./images/%E5%99%AC%E7%A5%9E%E8%80%85_%E8%A7%A3%E6%94%BE%E9%87%8D%E7%94%9F/%E5%99%AC%E7%A5%9E%E8%80%85_%E8%A7%A3%E6%94%BE%E9%87%8D%E7%94%9F_%E5%AF%A6%E6%A9%9F%E6%B5%81%E7%A8%8B%E5%9C%96_%E7%B9%81%E4%B8%AD.jpg",
  "./images/%E5%99%AC%E7%A5%9E%E8%80%85_%E8%A7%A3%E6%94%BE%E9%87%8D%E7%94%9F/%E5%99%AC%E7%A5%9E%E8%80%85_%E8%A7%A3%E6%94%BE%E9%87%8D%E7%94%9F_%E6%97%A5%E6%96%87%E5%AF%A6%E6%A9%9F%E6%B5%81%E7%A8%8B%E5%9C%96.jpg",
  "./images/%E5%99%AC%E7%A5%9E%E8%80%85_%E8%A7%A3%E6%94%BE%E9%87%8D%E7%94%9F/%E5%99%AC%E7%A5%9E%E8%80%85_%E8%A7%A3%E6%94%BE%E9%87%8D%E7%94%9F_%E6%97%A5%E6%96%87AT%E5%AF%A6%E6%A9%9F%E6%B5%81%E7%A8%8B%E5%9C%96.jpg",
  "./images/%E5%99%AC%E7%A5%9E%E8%80%85_%E8%A7%A3%E6%94%BE%E9%87%8D%E7%94%9F/%E5%99%AC%E7%A5%9E%E8%80%85_%E8%A7%A3%E6%94%BE%E9%87%8D%E7%94%9F_%E6%B5%81%E7%A8%8B%E5%9C%96.png",
  "./images/%E5%99%AC%E7%A5%9E%E8%80%85_%E8%A7%A3%E6%94%BE%E9%87%8D%E7%94%9F/%E5%99%AC%E7%A5%9E%E8%80%85_%E8%A7%A3%E6%94%BE%E9%87%8D%E7%94%9F_AT%E5%AF%A6%E6%A9%9F%E6%B5%81%E7%A8%8B%E5%9C%96_%E7%B9%81%E4%B8%AD.jpg",
  "./images/%E5%9B%9E%E8%83%B4%E9%BB%98%E7%A4%BA%E9%8C%84_%E7%8B%82%E5%AE%B4/%E5%9B%9E%E8%83%B4%E9%BB%98%E7%A4%BA%E9%8C%84_%E7%8B%82%E5%AE%B4_%E5%AF%A6%E6%A9%9F%E6%B5%81%E7%A8%8B%E5%9C%96_%E7%B9%81%E4%B8%AD.png",
  "./images/%E5%9B%9E%E8%83%B4%E9%BB%98%E7%A4%BA%E9%8C%84_%E7%8B%82%E5%AE%B4/%E5%9B%9E%E8%83%B4%E9%BB%98%E7%A4%BA%E9%8C%84_%E7%8B%82%E5%AE%B4_%E6%97%A5%E6%96%87%E5%AF%A6%E6%A9%9F%E6%B5%81%E7%A8%8B%E5%9C%96.jpg",
  "./images/%E5%9B%9E%E8%83%B4%E9%BB%98%E7%A4%BA%E9%8C%84_%E7%8B%82%E5%AE%B4/%E5%9B%9E%E8%83%B4%E9%BB%98%E7%A4%BA%E9%8C%84_%E7%8B%82%E5%AE%B4_%E6%B5%81%E7%A8%8B%E5%9C%96.png",
  "./images/%E5%BF%AB%E6%89%93%E6%97%8B%E9%A2%A86/%E5%BF%AB%E6%89%93%E6%97%8B%E9%A2%A86_%E5%AF%A6%E6%A9%9F%E6%B5%81%E7%A8%8B%E5%9C%96_%E7%B9%81%E4%B8%AD.png",
  "./images/%E5%BF%AB%E6%89%93%E6%97%8B%E9%A2%A86/%E5%BF%AB%E6%89%93%E6%97%8B%E9%A2%A86_%E6%97%A5%E6%96%87%E5%AF%A6%E6%A9%9F%E6%B5%81%E7%A8%8B%E5%9C%96.webp",
  "./images/%E5%BF%AB%E6%89%93%E6%97%8B%E9%A2%A86/%E5%BF%AB%E6%89%93%E6%97%8B%E9%A2%A86_%E6%B5%81%E7%A8%8B%E5%9C%96.png",
  "./images/%E6%9D%B1%E4%BA%AC%E5%96%B0%E7%A8%AE/%E6%9D%B1%E4%BA%AC%E5%96%B0%E7%A8%AE_%E5%AF%A6%E6%A9%9F%E6%B5%81%E7%A8%8B%E5%9C%96_%E7%B9%81%E4%B8%AD.jpg",
  "./images/%E6%9D%B1%E4%BA%AC%E5%96%B0%E7%A8%AE/%E6%9D%B1%E4%BA%AC%E5%96%B0%E7%A8%AE_%E6%97%A5%E6%96%87%E5%AF%A6%E6%A9%9F%E6%B5%81%E7%A8%8B%E5%9C%96.jpg",
  "./images/%E6%9D%B1%E4%BA%AC%E5%96%B0%E7%A8%AE/%E6%9D%B1%E4%BA%AC%E5%96%B0%E7%A8%AE_%E6%97%A5%E6%96%87AT%E5%AF%A6%E6%A9%9F%E6%B5%81%E7%A8%8B%E5%9C%96.jpg",
  "./images/%E6%9D%B1%E4%BA%AC%E5%96%B0%E7%A8%AE/%E6%9D%B1%E4%BA%AC%E5%96%B0%E7%A8%AE_%E6%B5%81%E7%A8%8B%E5%9C%96.png",
  "./images/%E6%9D%B1%E4%BA%AC%E5%96%B0%E7%A8%AE/%E6%9D%B1%E4%BA%AC%E5%96%B0%E7%A8%AE_AT%E5%AF%A6%E6%A9%9F%E6%B5%81%E7%A8%8B%E5%9C%96_%E7%B9%81%E4%B8%AD.png",
  "./images/%E6%9D%B1%E4%BA%AC%E5%BE%A9%E4%BB%87%E8%80%85/%E6%9D%B1%E4%BA%AC%E5%BE%A9%E4%BB%87%E8%80%85_%E5%AF%A6%E6%A9%9F%E6%B5%81%E7%A8%8B%E5%9C%96_%E7%B9%81%E4%B8%AD.png",
  "./images/%E6%9D%B1%E4%BA%AC%E5%BE%A9%E4%BB%87%E8%80%85/%E6%9D%B1%E4%BA%AC%E5%BE%A9%E4%BB%87%E8%80%85_%E6%97%A5%E6%96%87%E5%AF%A6%E6%A9%9F%E6%B5%81%E7%A8%8B%E5%9C%96.jpg",
  "./images/%E6%9D%B1%E4%BA%AC%E5%BE%A9%E4%BB%87%E8%80%85/%E6%9D%B1%E4%BA%AC%E5%BE%A9%E4%BB%87%E8%80%85_%E6%B5%81%E7%A8%8B%E5%9C%96.png",
  "./images/%E7%82%8E%E7%82%8E%E6%B6%88%E9%98%B2%E9%9A%8A2/%E7%82%8E%E7%82%8E%E6%B6%88%E9%98%B2%E9%9A%8A2_%E5%AF%A6%E6%A9%9F%E6%B5%81%E7%A8%8B%E5%9C%96_%E7%B9%81%E4%B8%AD.png",
  "./images/%E7%82%8E%E7%82%8E%E6%B6%88%E9%98%B2%E9%9A%8A2/%E7%82%8E%E7%82%8E%E6%B6%88%E9%98%B2%E9%9A%8A2_%E6%97%A5%E6%96%87%E5%AF%A6%E6%A9%9F%E6%B5%81%E7%A8%8B%E5%9C%96.jpg",
  "./images/%E7%82%8E%E7%82%8E%E6%B6%88%E9%98%B2%E9%9A%8A2/%E7%82%8E%E7%82%8E%E6%B6%88%E9%98%B2%E9%9A%8A2_%E6%B5%81%E7%A8%8B%E5%9C%96.png",
  "./images/%E7%94%B2%E9%90%B5%E5%9F%8E%E7%9A%84%E5%8D%A1%E5%B7%B4%E5%85%A7%E9%87%8C_%E6%B5%B7%E9%96%80%E6%B1%BA%E6%88%B0/%E7%94%B2%E9%90%B5%E5%9F%8E%E7%9A%84%E5%8D%A1%E5%B7%B4%E5%85%A7%E9%87%8C_%E6%B5%B7%E9%96%80%E6%B1%BA%E6%88%B0_%E5%AF%A6%E6%A9%9F%E6%B5%81%E7%A8%8B%E5%9C%96_%E7%B9%81%E4%B8%AD.jpg",
  "./images/%E7%94%B2%E9%90%B5%E5%9F%8E%E7%9A%84%E5%8D%A1%E5%B7%B4%E5%85%A7%E9%87%8C_%E6%B5%B7%E9%96%80%E6%B1%BA%E6%88%B0/%E7%94%B2%E9%90%B5%E5%9F%8E%E7%9A%84%E5%8D%A1%E5%B7%B4%E5%85%A7%E9%87%8C_%E6%B5%B7%E9%96%80%E6%B1%BA%E6%88%B0_%E6%97%A5%E6%96%87%E5%AF%A6%E6%A9%9F%E6%B5%81%E7%A8%8B%E5%9C%96.jpg",
  "./images/%E7%94%B2%E9%90%B5%E5%9F%8E%E7%9A%84%E5%8D%A1%E5%B7%B4%E5%85%A7%E9%87%8C_%E6%B5%B7%E9%96%80%E6%B1%BA%E6%88%B0/%E7%94%B2%E9%90%B5%E5%9F%8E%E7%9A%84%E5%8D%A1%E5%B7%B4%E5%85%A7%E9%87%8C_%E6%B5%B7%E9%96%80%E6%B1%BA%E6%88%B0_%E6%B5%81%E7%A8%8B%E5%9C%96.png",
  "./images/%E7%A2%A7%E8%97%8D%E8%88%AA%E7%B7%9A_THE_ANIMATION/%E7%A2%A7%E8%97%8D%E8%88%AA%E7%B7%9A_THE_ANIMATION_%E5%AF%A6%E6%A9%9F%E6%B5%81%E7%A8%8B%E5%9C%96_%E7%B9%81%E4%B8%AD.png",
  "./images/%E7%A2%A7%E8%97%8D%E8%88%AA%E7%B7%9A_THE_ANIMATION/%E7%A2%A7%E8%97%8D%E8%88%AA%E7%B7%9A_THE_ANIMATION_%E6%97%A5%E6%96%87%E5%AF%A6%E6%A9%9F%E6%B5%81%E7%A8%8B%E5%9C%96.jpg",
  "./images/%E7%A2%A7%E8%97%8D%E8%88%AA%E7%B7%9A_THE_ANIMATION/%E7%A2%A7%E8%97%8D%E8%88%AA%E7%B7%9A_THE_ANIMATION_%E6%B5%81%E7%A8%8B%E5%9C%96.png",
  "./images/%E7%A7%91%E5%AD%B8%E8%B6%85%E9%9B%BB%E7%A3%81%E7%A0%B22/%E7%A7%91%E5%AD%B8%E8%B6%85%E9%9B%BB%E7%A3%81%E7%A0%B22_%E5%AF%A6%E6%A9%9F%E6%B5%81%E7%A8%8B%E5%9C%96_%E7%B9%81%E4%B8%AD.png",
  "./images/%E7%A7%91%E5%AD%B8%E8%B6%85%E9%9B%BB%E7%A3%81%E7%A0%B22/%E7%A7%91%E5%AD%B8%E8%B6%85%E9%9B%BB%E7%A3%81%E7%A0%B22_%E6%97%A5%E6%96%87%E5%AF%A6%E6%A9%9F%E6%B5%81%E7%A8%8B%E5%9C%96.jpg",
  "./images/%E7%A7%91%E5%AD%B8%E8%B6%85%E9%9B%BB%E7%A3%81%E7%A0%B22/%E7%A7%91%E5%AD%B8%E8%B6%85%E9%9B%BB%E7%A3%81%E7%A0%B22_%E6%B5%81%E7%A8%8B%E5%9C%96.png",
  "./images/%E7%B5%95%E5%B0%8D%E8%A1%9D%E6%BF%804/%E7%B5%95%E5%B0%8D%E8%A1%9D%E6%BF%804_%E5%AF%A6%E6%A9%9F%E6%B5%81%E7%A8%8B%E5%9C%96_%E7%B9%81%E4%B8%AD.png",
  "./images/%E7%B5%95%E5%B0%8D%E8%A1%9D%E6%BF%804/%E7%B5%95%E5%B0%8D%E8%A1%9D%E6%BF%804_%E6%97%A5%E6%96%87%E5%AF%A6%E6%A9%9F%E6%B5%81%E7%A8%8B%E5%9C%96.jpg",
  "./images/%E7%B5%95%E5%B0%8D%E8%A1%9D%E6%BF%804/%E7%B5%95%E5%B0%8D%E8%A1%9D%E6%BF%804_%E6%B5%81%E7%A8%8B%E5%9C%96.png",
  "./images/%E9%80%9A%E9%9D%88%E7%8E%8B/%E9%80%9A%E9%9D%88%E7%8E%8B_%E5%AF%A6%E6%A9%9F%E6%B5%81%E7%A8%8B%E5%9C%96_%E7%B9%81%E4%B8%AD.png",
  "./images/%E9%80%9A%E9%9D%88%E7%8E%8B/%E9%80%9A%E9%9D%88%E7%8E%8B_%E6%97%A5%E6%96%87%E5%AF%A6%E6%A9%9F%E6%B5%81%E7%A8%8B%E5%9C%96.jpg",
  "./images/%E9%80%9A%E9%9D%88%E7%8E%8B/%E9%80%9A%E9%9D%88%E7%8E%8B_%E6%B5%81%E7%A8%8B%E5%9C%96.png",
  "./images/%E9%AD%94%E7%89%A9%E7%8D%B5%E4%BA%BA_%E5%B4%9B%E8%B5%B7_%E7%A0%B4%E6%9B%89/%E9%AD%94%E7%89%A9%E7%8D%B5%E4%BA%BA_%E5%B4%9B%E8%B5%B7_%E7%A0%B4%E6%9B%89_%E5%AF%A6%E6%A9%9F%E6%B5%81%E7%A8%8B%E5%9C%96_%E7%B9%81%E4%B8%AD.png",
  "./images/%E9%AD%94%E7%89%A9%E7%8D%B5%E4%BA%BA_%E5%B4%9B%E8%B5%B7_%E7%A0%B4%E6%9B%89/%E9%AD%94%E7%89%A9%E7%8D%B5%E4%BA%BA_%E5%B4%9B%E8%B5%B7_%E7%A0%B4%E6%9B%89_%E6%97%A5%E6%96%87%E5%AF%A6%E6%A9%9F%E6%B5%81%E7%A8%8B%E5%9C%96.webp",
  "./images/%E9%AD%94%E7%89%A9%E7%8D%B5%E4%BA%BA_%E5%B4%9B%E8%B5%B7_%E7%A0%B4%E6%9B%89/%E9%AD%94%E7%89%A9%E7%8D%B5%E4%BA%BA_%E5%B4%9B%E8%B5%B7_%E7%A0%B4%E6%9B%89_%E6%B5%81%E7%A8%8B%E5%9C%96.png",
  "./images/L%E7%82%8E%E7%82%8E%E6%B6%88%E9%98%B2%E9%9A%8A/L%E7%82%8E%E7%82%8E%E6%B6%88%E9%98%B2%E9%9A%8A_%E5%AF%A6%E6%A9%9F%E6%B5%81%E7%A8%8B%E5%9C%96_%E7%B9%81%E4%B8%AD.png",
  "./images/L%E7%82%8E%E7%82%8E%E6%B6%88%E9%98%B2%E9%9A%8A/L%E7%82%8E%E7%82%8E%E6%B6%88%E9%98%B2%E9%9A%8A_%E6%97%A5%E6%96%87%E5%AF%A6%E6%A9%9F%E6%B5%81%E7%A8%8B%E5%9C%96.jpg",
  "./images/L%E7%82%8E%E7%82%8E%E6%B6%88%E9%98%B2%E9%9A%8A/L%E7%82%8E%E7%82%8E%E6%B6%88%E9%98%B2%E9%9A%8A_%E6%B5%81%E7%A8%8B%E5%9C%96.png",
  "./images/Smartslot_%E6%83%A1%E9%9D%88%E5%8F%A4%E5%A0%A15/Smartslot_%E6%83%A1%E9%9D%88%E5%8F%A4%E5%A0%A15_%E5%AF%A6%E6%A9%9F%E6%B5%81%E7%A8%8B%E5%9C%96_%E7%B9%81%E4%B8%AD.png",
  "./images/Smartslot_%E6%83%A1%E9%9D%88%E5%8F%A4%E5%A0%A15/Smartslot_%E6%83%A1%E9%9D%88%E5%8F%A4%E5%A0%A15_%E6%97%A5%E6%96%87%E5%AF%A6%E6%A9%9F%E6%B5%81%E7%A8%8B%E5%9C%96.jpg",
  "./images/Smartslot_%E6%83%A1%E9%9D%88%E5%8F%A4%E5%A0%A15/Smartslot_%E6%83%A1%E9%9D%88%E5%8F%A4%E5%A0%A15_%E6%B5%81%E7%A8%8B%E5%9C%96.png"
];

self.addEventListener("install", (e) => {
  e.waitUntil(
    caches.open(CACHE_NAME).then((cache) => {
      const all = CORE_ASSETS.concat(IMAGE_ASSETS);
      return Promise.allSettled(all.map((u) => cache.add(u).catch(() => null)));
    }).then(() => self.skipWaiting())
  );
});

self.addEventListener("activate", (e) => {
  e.waitUntil(
    caches.keys().then((keys) =>
      Promise.all(keys.filter((k) => k !== CACHE_NAME).map((k) => caches.delete(k)))
    ).then(() => self.clients.claim())
  );
});

self.addEventListener("fetch", (e) => {
  if (e.request.method !== "GET") return;
  const reqUrl = new URL(e.request.url);
  if (reqUrl.origin !== self.location.origin) return;

  const isImg = reqUrl.pathname.includes("/images/") || /\.(png|jpe?g|webp|gif|svg)$/i.test(reqUrl.pathname);
  if (isImg) {
    // 圖片採 Cache-First，現場秒開且節省流量
    e.respondWith(
      caches.match(e.request).then((cached) => {
        if (cached) return cached;
        return fetch(e.request).then((res) => {
          if (res && res.status === 200) {
            const copy = res.clone();
            caches.open(CACHE_NAME).then((cache) => cache.put(e.request, copy));
          }
          return res;
        });
      })
    );
    return;
  }

  // 主程式與攻略資料採 Network-First（附 3 秒逾時 + 離線快取備援）
  e.respondWith(
    (async () => {
      const ctrl = new AbortController();
      const timer = setTimeout(() => ctrl.abort(), 3000);
      try {
        const res = await fetch(e.request, { signal: ctrl.signal });
        clearTimeout(timer);
        if (res && res.status === 200) {
          const copy = res.clone();
          caches.open(CACHE_NAME).then((cache) => cache.put(e.request, copy));
        }
        return res;
      } catch (_) {
        clearTimeout(timer);
        const cached = await caches.match(e.request);
        if (cached) return cached;
        if (e.request.mode === "navigate") {
          return caches.match("./index.html");
        }
        return Response.error();
      }
    })()
  );
});
