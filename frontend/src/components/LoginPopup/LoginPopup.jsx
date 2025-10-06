import React, {  useContext, useState } from 'react'
import './LoginPopup.css'
import { assets } from '../../assets/assets'
import { StoreContext } from './../context/StoreContext';
import axios from 'axios'

const LoginPopup = ({setShowLogin}) => {

    const {url, setToken} = useContext(StoreContext)

    const [error, setError] = useState("");
    const [loading, setLoading] = useState(false);

    const [currentState, setCurrentState] = useState('Login')
    const [data, setData] = useState({
        name:"",
        email:"",
        password:""
    })

    const onChangeHandler = (event) =>{
        const name = event.target.name
        const value = event.target.value 
        setData(data=>({...data,[name]:value}))
        setError("");
    }

   const onLogin = async (event) =>{
    event.preventDefault()
    setLoading(true);        // ADDED
    setError("");            // ADDED
    
    let newUrl = url;
    if(currentState==='Login'){
        newUrl+= "/api/user/login"
    }else{
        newUrl += "/api/user/register"
    }

    try {                    // ADDED try-catch wrapper
        const response = await axios.post(newUrl,data);

        if(response.data.success){
            setToken(response.data.token);
            localStorage.setItem("token", response.data.token)
            setShowLogin(false);
        }else{
            setError(response.data.message);  // CHANGED from alert
        }
    } catch (error) {        // ADDED catch block
        if (error.response && error.response.status === 401) {
            setError(error.response.data.message || "Invalid credentials");
        } else if (error.response && error.response.data.message) {
            setError(error.response.data.message);
        } else {
            setError("An error occurred. Please try again.");
        }
    } finally {              // ADDED finally block
        setLoading(false);
    }
}

  return (
    <div className='login-popup'>
        <form onSubmit={onLogin} className="login-popup-container">
            <div className="login-popup-title">
                <h2>{currentState}</h2>
                <img onClick={()=>setShowLogin(false)} src={assets.cross_icon} alt="" />
            </div>
            <div className="login-popup-inputs">
                {currentState==='Login'?<></>: <input name='name' onChange={onChangeHandler} value={data.name} type="text" placeholder='Your name' required />}
               
                <input name='email' onChange={onChangeHandler} value={data.email} type="email" placeholder='Your email' required />
                <input name='password' onChange={onChangeHandler} value={data.password} type="password" placeholder='Password' required />
            </div>
            {error && (
                <div className="login-popup-error">
                    {error}
                </div>
            )}

            <button type='submit' disabled={loading}>
                {loading ? "Please wait..." : (currentState==='Sign Up'?'Create account':'Login')}
            </button>            
            <div className="login-popup-condition">
                <input type="checkbox" required />
                <p>By continuing, I agree to the terms of use & privacy policy</p>
            </div>
            {currentState==='Login'?
             <p>Create a new account? <span onClick={()=> setCurrentState('Sign Up')}>Click here</span></p>
             :<p>Already have an account? <span onClick={()=> setCurrentState('Login')}>Login here</span></p>}
            
            
        </form>
    </div>
  )
}

export default LoginPopup