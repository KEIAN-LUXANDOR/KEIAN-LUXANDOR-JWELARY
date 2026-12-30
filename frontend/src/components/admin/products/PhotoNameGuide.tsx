import MetalSwatch from '@/components/admin/common/MetalSwatch';

const COLORS = [
  { letter: 'Y', color: 'Yellow Gold' },
  { letter: 'R', color: 'Rose Gold' },
  { letter: 'W', color: 'White Gold' },
  { letter: 'S', color: 'Silver' },
];

/** Add and edit product: how to name photos and videos, so each one gets its gold color. The rule itself is in lib/admin/products/mediaFiles.ts. */
export default function PhotoNameGuide() {
  return (
    <section className="name-guide" aria-labelledby="name-guide-title">
      <h3 id="name-guide-title">How to name photos and videos</h3>
      <p>
        <strong>SKU + @ + color letter + - + number.</strong> For example, for a product with the SKU KLJ001:
      </p>
      <table>
        <thead>
          <tr>
            <th scope="col">Color</th>
            <th scope="col">Letter</th>
            <th scope="col">For example</th>
          </tr>
        </thead>
        <tbody>
          {COLORS.map(({ letter, color }) => (
            <tr key={letter}>
              <td>
                <MetalSwatch metal={color} />
              </td>
              <td>
                <strong>@{letter}</strong>
              </td>
              <td>
                <code>KLJ001@{letter}-1.png</code>, <code>KLJ001@{letter}-2.png</code>, <code>KLJ001@{letter}-3.mp4</code>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      <ul>
        <li>KLJ001 is only an example: write your own SKU there.</li>
        <li>The number is the order on the product page: 1, 2, 3 …</li>
      </ul>
    </section>
  );
}
