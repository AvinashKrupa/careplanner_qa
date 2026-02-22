import { generateResources } from '@/pages/Calendar/constants';
import './Legend.css';
import { colorMap } from '@/pages/Calendar/utils/color.utils';

const Legend = ({ visiblePeople, togglePersonVisibility }) => {
  return (
    <div className="legend">
      <h4>Legend</h4>
      {generateResources().map((person) => (
        <label
          key={person.id}
          style={{ display: 'flex', alignItems: 'center', gap: '5px' }}
        >
          <input
            type="checkbox"
            checked={visiblePeople.includes(person.id)}
            onChange={() => togglePersonVisibility(person.id)}
          />
          <span
            style={{
              width: '15px',
              height: '15px',
              backgroundColor: colorMap.get(person.id),
              display: 'inline-block',
            }}
          />
          {person.id}
        </label>
      ))}
    </div>
  );
};
export default Legend;
