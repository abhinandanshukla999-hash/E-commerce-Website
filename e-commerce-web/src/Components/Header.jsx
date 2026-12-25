import React from 'react'

function Header() {
  return (
    <div>
      <div className='flex text-center justify-between bg-blue-100/50 w-full w-screen  rounded-5 m-0 p-0 shadow-xl'>

        <div className='grid m-0 p-1'>

          <span className='m-2-auto text-blue-950 font-bold text-4xl  m-0'>UNIVERSE</span>

        </div>
        <div className='p-3'>
          <span className='text-cyan-600 font-bold text-bottom justify-center'>A legacy of fashion style and technology</span>
        </div>

        {/* <div className='text-justify text-red-600 font-bold italic'>
          Login/Signup
        </div> */}


      </div>
    </div>
  )
}

export default Header