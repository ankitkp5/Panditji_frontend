import { useState } from 'react';
import { locationApi } from '../api/locationApi';
import { getErrorMessage } from '../api/client';

/** Home par: "Apna pincode daalein" — service hai ya nahi turant bataye */
export default function PincodeChecker() {
  const [pincode, setPincode] = useState('');
  const [result, setResult] = useState(null);
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const check = async (e) => {
    e.preventDefault();
    setBusy(true); setError(''); setResult(null);
    try {
      setResult(await locationApi.check(pincode, 'Check'));
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <form className="pincode-check" onSubmit={check}>
      <label htmlFor="pin">Kya aapke area me service hai?</label>
      <div className="pincode-row">
        <input id="pin" className="input" inputMode="numeric" pattern="[0-9]{6}" maxLength={6} required
               placeholder="Pincode, jaise 411038" value={pincode} onChange={(e) => setPincode(e.target.value.replace(/\D/g, ''))} />
        <button className="btn btn-primary" disabled={busy}>{busy ? 'Dekh rahe hain…' : 'Check karein'}</button>
      </div>
      {result && (
        <p className={result.isServiceable ? 'pin-ok' : 'pin-no'} role="status">{result.message}</p>
      )}
      {error && <p className="pin-no" role="alert">{error}</p>}
    </form>
  );
}
