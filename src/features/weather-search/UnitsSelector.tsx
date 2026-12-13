import type { Units } from '../../types/weather.types';

type UnitsSelectorProps = {
  units: Units;
  onUnitsChange: (units: Units) => void;
};

export function UnitsSelector({ units, onUnitsChange }: UnitsSelectorProps) {
  return (
    <fieldset>
      <legend>Temperature units</legend>

      <label>
        <input
          type="radio"
          name="units"
          value="metric"
          checked={units === 'metric'}
          onChange={() => onUnitsChange('metric')}
        />
        Celsius (°C)
      </label>

      <label>
        <input
          type="radio"
          name="units"
          value="imperial"
          checked={units === 'imperial'}
          onChange={() => onUnitsChange('imperial')}
        />
        Fahrenheit (°F)
      </label>
    </fieldset>
  );
}
