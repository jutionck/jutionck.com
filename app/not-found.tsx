import Recovery from './recovery';
import { recoveryFonts } from './recovery-fonts';

export const metadata = { title: 'Page not found | Jution Candra Kirana' };

export default function NotFound() {
  return (
    <div className={recoveryFonts}>
      <Recovery status={404} />
    </div>
  );
}
