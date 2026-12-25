import React, { useState } from 'react'

function Nav() {
  const [search,setSearch]=useState(null);
  const handleClick=()=>{

  }
  return (
    <div>
      <div className='bg-blue-100/50'>
        <input
         type="text"
         placeholder='eg. T-shirts,shirts,pants,sarees and many more'
         onClick={handleClick}
         onSubmit={handleSubmit}
         value={search.value}
         className='rounded-4 shadow-xl border-4 w-50' />
      </div>
    </div>
  )
}

export default Nav