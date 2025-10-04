import AsyncStorage from '@react-native-async-storage/async-storage'; //store the data
import { useIsFocused, useNavigation } from '@react-navigation/native';
import React, { useEffect, useState, useCallback, useMemo, useRef } from 'react';
import { Easing, Animated, Image,  ActivityIndicator,StyleSheet, Text, TouchableOpacity, Dimensions, View, ScrollView } from 'react-native';
import SortableList from 'react-native-sortable-list';
import { daysBetween } from '../utils/getDate';

const CoundownDay = ({ route }) => {
  const navigation = useNavigation(); // get the navigation object to navigate to other screens.
  const dayKey = 'day_data'; 
  const [lists, setLists] = useState([]); //initialize lists as an empty array and a function setLists to update this state.
  const [adjust, setAdjust] = useState(false); //set default state false
  const isFocused = useIsFocused(); //Use useIsFocuesd function in react-navigation library to see whether the screen is focused

  const listItem = useCallback(async () => {
    try {
      const dayData = await AsyncStorage.getItem(dayKey); //retrieve data from async storage
      const parsedData = JSON.parse(dayData); //parse the data into javascript object
      setLists(parsedData);
      return Promise.resolve(parsedData);
    } catch (e) {
      console.log(e);
    }
  }, []);

  navigation.setOptions({
    headerShown: true,
    title: 'Countdown Day',
    headerTitleAlign: 'center',
    headerLeft: () => (
      <TouchableOpacity onPress={() => {
        if (!adjust) {
          setAdjust(true)
        } else {
          listItem();
          setAdjust(false)
        } //set whether is adjusted
      }} style={{ paddingLeft: 20 }}> 
        <Image source={require('../resources/reduce.png')} style={{ height: 30, width: 30 }} /> 
      </TouchableOpacity> //Reduce button on the top left corner
    ),
    headerRight: () => (
      <TouchableOpacity onPress={() => { navigation.navigate('AddNewDay') }} //navigates to the AddNewDay page
        style={{ paddingRight: 20 }}>
        <Image source={require('../resources/add.png')} style={{ height: 30, width: 30 }} />
      </TouchableOpacity> 
    ),
  });

  useEffect(() => {
    if (isFocused) {
      listItem();
    }
  }, [isFocused]); //When focused, run the listItem callback function

  const Row = ({ active, data }) => { //display the name and date
    const { eventName, date } = data; //two props of the data value
    const [loading, setLoading] = useState(false);
    const activeAnim = useRef(new Animated.Value(0));//animated Value with initial value 0 to create an animation when the row is active.
    const style = useMemo(
      () => ({
        ...Platform.select({

          android: {
            transform: [
              {
                scale: activeAnim.current.interpolate({
                  inputRange: [0, 1],
                  outputRange: [1, 1.07],
                }),
              },
            ],
            elevation: activeAnim.current.interpolate({
              inputRange: [0, 1],
              outputRange: [2, 6],
            }),
          },
        }),
      }), //memorize the style object to avoid unnecessary re-renders.
      [],
    );

    const handleDelete = useCallback(async () => {
      setLoading(true);
      const res = await listItem();
      const newData = Object.entries(res)
        .filter(([k, v]) => !(v.eventName === eventName && v.date === date)) // filter the data in the storage
        .reduce((obj, [k, v], i) => ({ ...obj, [i]: v }), {}); //reduce the data
      await AsyncStorage.setItem(dayKey, JSON.stringify(newData));
      setLoading(false);
      setLists(newData); //return the data
    }, [eventName, date]); 

    useEffect(() => {
      Animated.timing(activeAnim.current, {
        duration: 300, //duration of 300 ms
        easing: Easing.bounce, //bouncing effect
        toValue: Number(active),
        useNativeDriver: false,
      }).start();
    }, [active]); //show an animation when deleting

    return (
      <Animated.View style={[styles.row,style]}>
        <View style={styles.adjustItem}>
          <Text style={styles.name}>{eventName}</Text>
          <View style={{ backgroundColor: '#447bfe', borderRadius: 5 }}>
            <Text style={styles.number}>{daysBetween(date)} days</Text>
          </View>
        </View>
        <TouchableOpacity onPress={handleDelete} disabled={loading}>
          {loading ? (
            <ActivityIndicator />
          ) : (
            <Image source={require('../resources/delete.png')} style={styles.deleteButton} />
          )} 
        </TouchableOpacity>
      </Animated.View>
    );
  };

  const renderRow = useCallback(({ data, active }) => {
    return <Row data={data} active={active} />;
  }, [lists]); //indicate if the row is active

  const onReleaseRow = useCallback(async (key, currentOrder) => {
    let afterData = {};
    for (let i = 0; i < currentOrder.length; i++) {
      const key = currentOrder[i]; //rearrange the list
      afterData[i] = lists[key]
    }
    await AsyncStorage.setItem(dayKey, JSON.stringify(afterData)); //save the data to the storage
  }, [adjust]); 


  useEffect(() => {
  }, [lists]);

  return (
    <View style={styles.container}>
      {lists !== null && adjust ? ( // when both is ture, render the sortable list component
        <SortableList
          data={lists}
          renderRow={renderRow}
          onReleaseRow={onReleaseRow}
        />
      ) : (
        <View>
          {lists !== null && !adjust ? (
            <ScrollView style={{ padding: 18 }}>
              {Object.keys(lists).map((key) => {
                const item = lists[key];
                return (
                  <View style={styles.listItem}>
                    <Text style={styles.name}>{item.eventName}</Text> 
                    <View style={{ backgroundColor: '#447bfe', borderRadius: 5 }}>
                      <Text style={styles.number}>{daysBetween(item.date)} days</Text> 
                    </View> 
                  </View>
                );
              })}
            </ScrollView> //show the event name and the days between the dates using the function
          ) : (
            <View />
          )}
        </View>
      )}
    </View>
  )
}

export default CoundownDay

const styles = StyleSheet.create({
  container: {
    flex: 1,
  },
  name: {
    flex: 1,
    marginRight: 8,
    fontSize: 23,
  },
  number: {
    fontSize: 23,
    color: 'white', // Set the font color white
    padding: 5
  },
  title: {
    fontSize: 20,
    paddingVertical: 20,
    color: '#999999',
  },
  row: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderColor: '#ccc',
    padding: 18,
    borderRadius: 2,
    marginHorizontal: 20,
    marginVertical: 4,
  },
  number: {
    fontSize: 23,
    color: 'white', // Set the font color white
    padding: 5
  },
  listItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    borderWidth: 2,
    borderColor: '#ccc',
    borderRadius: 2,
    padding: 18,
    marginVertical: 4,
    marginBottom: 20,
  },
  adjustItem: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
  },
  deleteButton: {
    width: 36,
    height: 36,
    position: 'relative',
    top: -23
  }
});
