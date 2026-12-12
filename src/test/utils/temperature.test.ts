import {
  celsiusToFahrenheit,
  fahrenheitToCelsius,
  formatTemperature,
} from '../../utils/temperature';

describe('temperature utilities', () => {
  it('converts Fahrenheit to Celsius', () => {
    expect(fahrenheitToCelsius(68)).toBeCloseTo(20);
  });

  it('converts Celsius to Fahrenheit', () => {
    expect(celsiusToFahrenheit(20)).toBe(68);
  });

  it('formats metric temperatures', () => {
    expect(formatTemperature(20, 'metric')).toBe('20.0 °C');
  });

  it('converts and formats imperial temperatures', () => {
    expect(formatTemperature(20, 'imperial')).toBe('68.0 °F');
  });

  it('formats negative temperatures', () => {
    expect(formatTemperature(-5, 'metric')).toBe('-5.0 °C');
  });
});
