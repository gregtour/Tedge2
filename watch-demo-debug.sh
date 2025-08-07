cd backend
javac *.java -d class &&
cd ../web  &&
java -cp ../backend/class BuildMain -watch -debug -target Workbench.xml &&
echo "Done"
