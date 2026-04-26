import loginImage from '../../assets/LoginImage.png'

export default function LoginLeftPanel() {
  return (
    <div className="hidden lg:block lg:w-1/2 relative">
      <img
        src={loginImage}
        alt="CTFT Fleet"
        className="absolute inset-0 w-full h-full object-cover object-center"
      />
    </div>
  )
}
