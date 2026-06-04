function RiskByDepartment({ items }) {
  const maxValue = Math.max(...items.map((item) => item.value), 1)

  return (
    <ul className="department-list">
      {items.map((item) => (
        <li key={item.name} className="department-row">
          <div className="department-row__header">
            <span>{item.name}</span>
            <span>{item.value}</span>
          </div>
          <div className="department-row__track">
            <span
              className={`department-row__bar department-row__bar--${item.tone}`}
              style={{ width: `${(item.value / maxValue) * 100}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}

export default RiskByDepartment
