cd backend
javac *.java -d class &&
cd ../web  &&
java -cp ../backend/class BuildMain -debug -target Workbench.xml &&
echo "Done"
