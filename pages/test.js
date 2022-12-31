import { useState } from 'react'
import { Listbox } from '@headlessui/react'

const people = [
  { id: 1, name: 'Durward Reynolds' },
  { id: 2, name: 'Kenton Towne' },
  { id: 3, name: 'Therese Wunsch' },
  { id: 4, name: 'Benedict Kessler' },
  { id: 5, name: 'Katelyn Rohan' },
]

export default function MyListbox() {
  const [selectedPerson, setSelectedPerson] = useState(people[0])

  return (
    <div>
      {/* <Listbox value={selectedPerson} onChange={setSelectedPerson}>
        <Listbox.Label>Assignee:</Listbox.Label>
        <Listbox.Button>{selectedPerson.name}</Listbox.Button>
        <Listbox.Options>
          {people.map((person) => (
            <Listbox.Option key={person.id} value={person}>
              {person.name}
            </Listbox.Option>
          ))}
        </Listbox.Options>
      </Listbox> */}
      <div>
        {people[0].name && <h1>It is working</h1>}
        {people[0].id == 1 && <h2>I am getting better everyday</h2>}
        {false ? <p1>It is true and working</p1> : true ? <h1>second true</h1> : <button>Second false</button>}
      </div>
    </div>

  )
}