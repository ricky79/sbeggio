// SPDX-License-Identifier: GPL-3.0-or-later
// Copyright (C) 2026 Riccardo Oliosi

import { describe, expect, it } from 'vitest';
import { calcolaGiornata, minutiDovuti } from '../src/core/calcolo';
import { festivo, pasqua, pasquetta, patronoValido } from '../src/core/festivi';
import { normalizzaImpostazioni } from '../src/storage/migrazioni';
import { giornata, impostazioni } from './helpers';

describe('festivi', () => {
  it('Pasqua e Pasquetta', () => {
    expect(pasqua(2024)).toBe('2024-03-31');
    expect(pasqua(2025)).toBe('2025-04-20');
    expect(pasqua(2026)).toBe('2026-04-05');
    expect(pasqua(2027)).toBe('2027-03-28');
    expect(pasquetta(2026)).toBe('2026-04-06');
    expect(pasquetta(2024)).toBe('2024-04-01');
  });

  it('i festivi nazionali, a data fissa e mobili', () => {
    expect(festivo('2026-12-08')).toBe('Immacolata Concezione');
    expect(festivo('2026-04-06')).toBe('Lunedì dell\'Angelo');
    expect(festivo('2027-01-06')).toBe('Epifania');
    expect(festivo('2026-12-09')).toBeNull();
    expect(festivo('2026-04-07')).toBeNull();
  });

  it('il santo patrono, se impostato', () => {
    expect(festivo('2026-12-07')).toBeNull();
    expect(festivo('2026-12-07', '12-07')).toBe('Santo patrono');
    expect(patronoValido('12-07')).toBe('12-07');
    expect(patronoValido('02-29')).toBe('02-29');
    expect(patronoValido('02-30')).toBeNull();
    expect(patronoValido('7/12')).toBeNull();
    expect(patronoValido(null)).toBeNull();
  });

  it('nei festivi le ore dovute sono zero', () => {
    const imp = impostazioni();
    expect(minutiDovuti('2026-12-08', imp)).toBe(0); // martedì, Immacolata
    expect(minutiDovuti('2026-12-09', imp)).toBe(imp.minutiDovuti.predefinito);
    expect(minutiDovuti('2026-06-29', { ...imp, santoPatrono: '06-29' })).toBe(0);
  });

  it('due ore e mezza di lavoro in un festivo: tutto straordinario, nessun permesso', () => {
    const r = calcolaGiornata(
      giornata(
        [
          ['ENTRATA', '09:00'],
          ['USCITA_ANTICIPATA', '11:30'],
        ],
        { data: '2026-12-08' },
      ),
      impostazioni(),
      null,
    );
    expect(r.dovuti).toBe(0);
    expect(r.permesso).toBe(0);
    expect(r.lavorati).toBe(150);
    expect(r.saldo).toBe(150);
  });

  it('il santo patrono si salva e si ripristina dal backup', () => {
    expect(normalizzaImpostazioni({ santoPatrono: '12-07' }).santoPatrono).toBe('12-07');
    expect(normalizzaImpostazioni({ santoPatrono: '13-40' }).santoPatrono).toBeNull();
    expect(normalizzaImpostazioni({}).santoPatrono).toBeNull();
  });
});

describe('pulsanti nei giorni senza ore dovute', () => {
  it('niente permessi: entrata, poi uscita, con la pausa a disposizione', async () => {
    const { azioniDisponibili } = await import('../src/core/statoGiornata');
    expect(azioniDisponibili('NON_INIZIATA', false, false, true)).toEqual({ principali: ['ENTRATA'], secondarie: [] });
    expect(azioniDisponibili('AL_LAVORO', false, true, true)).toEqual({ principali: ['USCITA'], secondarie: ['INIZIO_PAUSA'] });
    expect(azioniDisponibili('AL_LAVORO', true, false, true)).toEqual({ principali: ['USCITA'], secondarie: ['INIZIO_PAUSA'] });
    expect(azioniDisponibili('IN_PAUSA', false, false, true).principali).toEqual(['FINE_PAUSA']);
  });
});
