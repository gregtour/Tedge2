cd backend
javac *.java -d class
cd ../web
java -cp ../backend/class ServerMain -target TankArena.xml
