import React from 'react'

const trust = [
    { id: 1, name: "Company A", logo: "/trust/logo1.png" },
    { id: 2, name: "Company B", logo: "/trust/logo2.png" },
    { id: 3, name: "Company C", logo: "/trust/logo3.png" },
    { id: 4, name: "Company D", logo: "/trust/logo4.png" },
    { id: 5, name: "Company E", logo: "/trust/logo5.png" },
   
]

const Trust = () => {
  return (
    <div className='w-full bg-white'>
      <div className='max-w-7xl mx-auto px-4 text-center'>
        <p className='text-gray-600 mb-8'>We are trusted by</p>
        <div className='flex flex-wrap justify-center items-center pb-6 gap-14'>
          {trust.map((i) => (
            <div key={i.id}>
              <img
                src={i.logo}
                alt={i.name}
                className='w-full h-6 object-cover'
              />
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}

export default Trust