import React from 'react'
import {createRoot} from 'react-dom/client'
import {KageLandingPage} from '@designcodeio/threeui/components/KageLandingPage'
import '@designcodeio/threeui/style.css'
function Scene(){
 return <div className="shader-frame"><KageLandingPage headingFont="onest" bodyFont="onest" headingWeight="400" bodyWeight="300" primaryColor="#e0231c" headingSize={46} bodySize={17} headingLetterSpacing={-0.012} applyScene={frame=>{frame.title='Aditya Dhiman — Portfolio'}} /></div>
}
createRoot(document.getElementById('root')).render(<Scene/>)
