export default function decorate(block) {
  block.innerHTML = `
    <div class="marquee" aria-hidden="true">
      <div class="marquee-track">
        <span>Ready-To-Wear</span><span class="marquee-dot">✦</span>
        <span>Vintage Finds</span><span class="marquee-dot">✦</span>
        <span>One of a Kind</span><span class="marquee-dot">✦</span>
        <span>Sustainable Fashion</span><span class="marquee-dot">✦</span>
        <span>Second Life Clothing</span><span class="marquee-dot">✦</span>
        <span>Ready-To-Wear</span><span class="marquee-dot">✦</span>
        <span>Vintage Finds</span><span class="marquee-dot">✦</span>
        <span>One of a Kind</span><span class="marquee-dot">✦</span>
        <span>Sustainable Fashion</span><span class="marquee-dot">✦</span>
        <span>Second Life Clothing</span><span class="marquee-dot">✦</span>
      </div>
    </div>`;
}
