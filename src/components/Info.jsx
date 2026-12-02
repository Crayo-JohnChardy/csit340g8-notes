import { useContext } from 'react'
import { SettingsContext } from '../SettingsContext'

function Info({ name }) {
  const { largeText, setLargeText } = useContext(SettingsContext)
  return (
    <div className="p-6 text-[13px] text-[#949494] border-t border-gray-100 bg-white">
      <button onClick={() => setLargeText(!largeText)} className="mb-1 cursor-pointer underline">
        {largeText ? 'Normal text' : 'Large text'}
      </button>
      <p>Created by {name}</p>
    </div>
  )
}
export default Info