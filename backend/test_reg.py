import main
from main import UserRegister
try:
    m = UserRegister(name="Test", vehicle_type="Bike", work_mode="hyper_local")
    print(main.register_user(m))
except Exception as e:
    import traceback
    traceback.print_exc()
